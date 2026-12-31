import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleDepth, zones } from '../src/ocean/depth.js'

const stops = [0, 800, 1900, 2950, 4000, 5400, 6800]

test('anchors stay at their milestone with or without scroll margin', () => {
  zones.forEach(([id, , meters], index) => {
    for (const offset of index ? [0, 64] : [0]) {
      const state = sampleDepth(stops, stops[index] + offset)
      assert.equal(state.id, id)
      assert.equal(state.meters, meters)
    }
  })
})

test('loading additional sections does not change the initial descent', () => {
  for (const y of [0, 400, 799, 800]) {
    assert.deepEqual(sampleDepth(stops.slice(0,2), y), sampleDepth(stops, y))
  }
})

test('depth never reverses on descent and stops at the seabed', () => {
  let depth = 0
  for (let y = 0; y < 8000; y++) {
    const state = sampleDepth(stops, y)
    assert.ok(state.meters >= depth && state.progress <= 1)
    depth = state.meters
  }
  assert.equal(depth, 4000)
})
