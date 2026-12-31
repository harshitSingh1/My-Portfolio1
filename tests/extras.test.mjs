import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { zones } from '../src/ocean/depth.js'
import { echoes, scan } from '../src/ocean/sonar.js'
import { respond } from '../src/data/commands.js'

test('every zone has a unique signal and repeat pings do not advance the count', () => {
  let log = {found:[],pulse:0}
  for (const [id] of zones) {
    assert.ok(echoes[id])
    log = scan(scan(log,id),id)
  }
  assert.equal(new Set(Object.values(echoes)).size,zones.length)
  assert.equal(log.pulse,2*zones.length)
  assert.deepEqual(log.found,zones.map(([id]) => id))
})

test('both terminal clues resolve and résumé assets exist', () => {
  assert.match(respond('Nautilus').lines[1],/abyss/)
  assert.equal(respond('abyss').links[0][1],'#contact')
  assert.deepEqual(respond('résumé'),respond('resume'))
  for (const [,link] of respond('resume').links) {
    assert.ok(existsSync(new URL('../static/'+link,import.meta.url)))
  }
})
