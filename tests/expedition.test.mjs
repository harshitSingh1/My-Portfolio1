import test from 'node:test'
import assert from 'node:assert/strict'
import { restore,percent,unlocked,signals,keys,sites,species,secrets } from '../src/ocean/ledger.js'

test('ignore unknown and duplicate records, reject locked skins',()=>{
  assert.equal(percent(restore(null)),0)
  const s=restore({signals:['home','home','xx'],max:7000,skin:'gold',fed:-2})
  assert.deepEqual(s.signals,['home'])
  assert.equal(s.skin,'yellow')
  assert.equal(s.max,4000)
  assert.equal(s.fed,0)
})

test('scan, key, feeding and exploration thresholds persist across reloads',async()=>{
  globalThis.window=new EventTarget()
  const records=new Map()
  globalThis.localStorage={getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)}
  const log=await import('../src/ocean/ledger.js?session')
  const found=[]
  window.addEventListener('dive-unlock',e=>found.push(e.detail))
  for(const id of signals.slice(0,-1)) log.mark('signals',id)
  assert.equal(log.mark('signals','home'),false)
  assert.deepEqual(found,[])
  log.mark('signals',signals.at(-1))
  for(const key of keys) log.mark('keys',key)
  assert.deepEqual(found,['atlantis','chest'])
  for(let i=0;i<24;i++) log.meal()
  assert.equal(unlocked(log.snapshot())[1],false)
  log.meal()
  assert.ok(log.snapshot().secrets.includes('gold'))
  for(const id of sites) log.mark('projects',id)
  for(const name of Object.keys(species)) log.mark('species',name)
  log.recordDepth(4000)
  log.recordDepth(30)
  assert.deepEqual(unlocked(log.snapshot()),[true,true,true,true,true,true,false])
  log.wear('gold')
  assert.equal(log.snapshot().skin,'yellow')
  for(const id of Object.keys(secrets)) log.mark('secrets',id)
  log.wear('gold')
  const again=await import('../src/ocean/ledger.js?reload')
  assert.equal(percent(again.snapshot()),100)
  assert.equal(again.snapshot().skin,'gold')
  assert.equal(again.snapshot().max,4000)
  assert.equal(again.snapshot().fed,25)
  assert.equal(found.length,14)
})

test('blocked storage retains session discoveries',async()=>{
  globalThis.localStorage={getItem(){throw Error()},setItem(){throw Error()}}
  const log=await import('../src/ocean/ledger.js?private')
  log.mark('signals','home')
  assert.equal(log.persistent,false)
  assert.deepEqual(log.snapshot().signals,['home'])
})
