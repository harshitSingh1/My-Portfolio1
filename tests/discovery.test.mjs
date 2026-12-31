import test from 'node:test'
import assert from 'node:assert/strict'
import { respond } from '../src/data/commands.js'
import { colonies, examplesFor } from '../src/data/reef.js'
import { projects } from '../src/data/projects.js'

test('each reef skill has evidence and every gallery technology is discoverable', () => {
  const skills = colonies.flatMap(c => c.skills)
  assert.deepEqual(new Set(skills), new Set(projects.flatMap(p => p.technologies)))
  for (const skill of skills) {
    const examples = examplesFor(skill)
    assert.ok(examples.length, skill)
    for (const p of examples) assert.ok(p.links[0].url.startsWith('https://github.com/'))
  }
})

test('terminal numbers and links match the gallery', () => {
  projects.forEach((p,i) => {
    const result = respond(' VIEW  project '+(i+1))
    assert.equal(result.lines[0], p.title)
    assert.deepEqual(result.links, p.links.map(l => [l.text,l.url]))
  })
  for (let i=1; i<=5; i++) {
    assert.equal(respond('certificates').lines[i-1], i+'. '+respond('view cert '+i).lines[0])
  }
  assert.equal(respond('skills').links[0][1], '#skills')
  assert.equal(respond('clear'), null)
})

test('unknown commands and invalid indices return help', () => {
  for (const input of ['constructor','__proto__','view project 0','view cert 6','view project '+(projects.length+1)]) {
    assert.match(respond(input).lines[0], /No match/)
  }
})

test('each showcase entry has a unique preview key and distinct source and demo destinations', () => {
  assert.equal(new Set(projects.map(p => p.image)).size, projects.length)
  for (const project of projects) {
    assert.ok(project.image && project.title && project.description && project.summary)
    assert.equal(project.links[0].text, 'Code')
    assert.equal(new Set(project.links.map(l => l.url)).size, project.links.length)
    for (const link of project.links) {
      assert.ok(['Code', 'Live'].includes(link.text))
      assert.equal(new URL(link.url).protocol, 'https:')
    }
  }
})

test('terminal links to the achievements stop between the gallery and observatory', async () => {
  const { zones } = await import('../src/ocean/depth.js')
  const anchor = respond('achievements').links[0][1]
  const i = zones.findIndex(([id]) => '#'+id === anchor)
  assert.deepEqual(zones.slice(i-1,i+2).map(([id,,depth]) => [id,depth]), [
    ['projects',1000], ['achievements',2500], ['contact',4000],
  ])
})
