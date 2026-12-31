import test from 'node:test'
import assert from 'node:assert/strict'
import { steer, swim } from '../src/ocean/school.js'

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
