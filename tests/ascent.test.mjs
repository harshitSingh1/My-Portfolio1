import test from 'node:test'
import assert from 'node:assert/strict'
import { discover, ascentProgress, launch } from '../src/ocean/ascent.js'

test('revisiting a memory does not count twice, whale stays unlocked',()=>{
  let state={mask:1,pulse:0}
  for(const i of [1,0,2,1]){
    state=discover(state,i,4)
    assert.equal(state.whale,false)
  }
  state=discover(state,3,4)
  assert.equal(state.whale,true)
  assert.equal(discover(state,0,4).whale,true)
})
test('ascent accelerates then slows down without overshooting',()=>{
  assert.equal(ascentProgress(-1),0)
  assert.equal(ascentProgress(1225),.5)
  assert.equal(ascentProgress(3000),1)
  for(let ms=0;ms<2450;ms+=5) assert.ok(ascentProgress(ms+5)>=ascentProgress(ms))
  assert.ok(ascentProgress(500)<.15)
})
test('manual scroll cancels the journey, reduced motion skips to home',()=>{
  let callback,focused=false,reduced=false,anchor=''
  const classes=new Set()
  globalThis.document={getElementById:()=>({focus(){focused=true}}),
    documentElement:{classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},style:{setProperty(){},removeProperty(){}}}}
  globalThis.window=Object.assign(new EventTarget(),{scrollY:9000,scrollTo({top}){this.scrollY=top}})
  globalThis.matchMedia=()=>({matches:reduced})
  globalThis.history={replaceState(a,b,c){anchor=c}}
  globalThis.requestAnimationFrame=cb=>{callback=cb;return 1}
  globalThis.cancelAnimationFrame=()=>{callback=null}
  const root={closest:()=>false}
  launch(root)
  callback(performance.now()+1100)
  assert.ok(window.scrollY<9000 && window.scrollY>0)
  window.dispatchEvent(new Event('wheel'))
  assert.equal(callback,null)
  assert.equal(classes.size,0)
  assert.equal(focused,false)
  reduced=true
  launch(root)
  assert.equal(window.scrollY,0)
  assert.equal(focused,true)
  assert.equal(anchor,'#home')
})
