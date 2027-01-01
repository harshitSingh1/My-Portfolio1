import test from 'node:test'
import assert from 'node:assert/strict'
import { circle, oceanLife } from '../src/ocean/life.js'
import { lightAt, visitor } from '../src/ocean/conditions.js'
import { steer } from '../src/ocean/school.js'

test('local sunrise and sunset boundaries',()=>{
  assert.deepEqual([4,5,7,8,15,16,18,19,23].map(lightAt),
    ['night','dawn','dawn','day','day','sunset','sunset','night','night'])
})

test('both vortex directions work but straight lines and partial arcs do not',()=>{
  const path=Array.from({length:33},(_,i)=>({x:200+80*Math.cos(i*Math.PI/16),y:170+80*Math.sin(i*Math.PI/16)}))
  assert.deepEqual(circle(path),{x:200,y:170,r:80})
  assert.ok(circle(path.reverse()))
  assert.equal(circle(path.slice(0,17)),null)
  assert.equal(circle(path.map(p=>({...p,y:90}))),null)
})

test('depth, sonar, click inflation, idle and wake states',()=>{
  const school=Array.from({length:10},(_,i)=>({x:50+i*40,y:200,scale:1,angle:0,phase:i,alpha:1}))
  const life=oceanLife(school)
  const c={save(){},restore(){},beginPath(){},arc(){},stroke(){}}
  const frame=(depth,offset=0)=>life.frame(c,performance.now()+offset,800,600,72,depth)
  frame(.1)
  assert.ok(school[7].hidden && school[8].hidden)
  life.scan()
  frame(.8)
  assert.ok(!school[7].hidden && !school[8].hidden)
  assert.ok(life.input({type:'click',target:{},clientX:130,clientY:200}))
  assert.ok(school[2].puff>performance.now())
  frame(.8,27000)
  assert.ok(school[7].hidden && school[0].sleep)
  life.wake()
  frame(.2)
  assert.ok(!school[0].sleep)
})

test('one fish takes each pellet, three meals temporarily slow it',()=>{
  const fish=()=>({x:100,y:100,angle:0,speed:60,cruise:60,phase:0,group:0})
  const a=fish(),b=fish()
  for(let t=0;t<=2000;t+=1000) {
    const food=[{x:100,y:100}]
    for(const f of [a,b]) steer(f,[a,b],food,800,600,t,0)
    assert.equal(food.length,0)
  }
  assert.equal(a.full,6400)
  assert.equal(b.full,undefined)
})

test('all eight encounters draw finite geometry on narrow and wide screens',()=>{
  const original=globalThis.Path2D
  globalThis.Path2D=class {}
  try {
    const c=new Proxy({},{get:()=> (...args)=>{
      for(const value of args) if(typeof value==='number') assert.ok(Number.isFinite(value))
    }})
    for(const w of [360,1440]) for(let i=0;i<8;i++)
      for(const t of [0,.25,.5,.75,1]) visitor(c,i,t,w,740,210)
  } finally {
    if(original) globalThis.Path2D=original
    else delete globalThis.Path2D
  }
})
