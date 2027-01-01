import test from 'node:test'
import assert from 'node:assert/strict'
import { fire, respawn, steer, strike, swim } from '../src/ocean/school.js'

test('fish face the actual displacement while banking through every quadrant', () => {
  const f = {x:0,y:0,angle:0,speed:65,cruise:65}
  for (const [dx,dy] of [[1,1],[-1,1],[-1,-1],[1,-1],[0,1]]) {
    for (let i=0;i<40;i++) {
      const {x,y,angle} = f
      swim(f,dx,dy,90,1/30)
      const direction = Math.atan2(f.y-y,f.x-x)
      assert.ok(Math.cos(direction-f.angle) > .99999)
      assert.ok(Math.abs(f.angle-angle)<.16)
    }
    assert.ok(Math.cos(f.angle-Math.atan2(dy,dx))>.999)
  }
})

test('a fish turns toward a sinking pellet and consumes it', () => {
  const f = {x:300,y:150,speed:70,cruise:70,phase:0,group:0,angle:0}
  const food = [{x:130,y:280}]
  for (let i=0;i<150 && food.length;i++) {
    food[0].y += 19/30
    steer(f,[f],food,640,480,i*1000/30,1/30)
  }
  assert.equal(food.length,0)
})

test('SUBO fires outside its hull and only in range with a 60% hit threshold', async () => {
  const {warningDelay, fishColors, foodColors} = await import('../src/ocean/school.js')
  const subo = {x:0,y:0,hull:25,range:135}
  assert.equal(fire(subo,[{x:0,y:20},{x:140,y:0}],0),null)
  const school = [{x:80,y:0,fleeUntil:1000},{x:0,y:120}]
  let hits = 0
  for (let i=0;i<100;i++) {
    const shot = fire(subo,school,500,()=>i/100)
    assert.equal(shot.target,school[1])
    if (shot.hit) hits++
    else assert.ok(Math.hypot(shot.missX,shot.missY)>30)
    const delay = warningDelay(()=>i/100)
    assert.ok(delay>=10000 && delay<=12000)
  }
  assert.equal(hits,60)
  assert.equal(new Set(fishColors).size,12)
  assert.equal(new Set(foodColors).size,6)
})

test('three hits kill, misses do not count, and respawn resets health at seven seconds', () => {
  const fish = {x:60,y:50,cruise:70}
  const subo = {x:20,y:50,hull:10,range:100}
  const hit = {hit:true,x:30,y:50}
  strike(fish,hit,100)
  strike(fish,{hit:false},600)
  strike(fish,hit,1100)
  assert.equal(fish.hits,2)
  assert.equal(fish.diedAt,undefined)
  strike(fish,hit,1800)
  assert.equal(fish.diedAt,1800)
  assert.equal(fire(subo,[fish],5000),null)
  assert.equal(respawn(fish,8799,600,400,80),false)
  assert.equal(respawn(fish,8800,600,400,80,()=>.2),true)
  assert.equal(fish.hits,0)
  assert.equal(fish.diedAt,null)
  assert.equal(fish.speed,70)
})
