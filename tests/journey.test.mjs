import test from 'node:test'
import assert from 'node:assert/strict'
import { colonies,additional,examplesFor,relatedTo } from '../src/data/reef.js'
import { track } from '../src/ocean/route.js'

test('all selectable technologies use the existing project records',()=>{
  const names=colonies.flatMap((colony,i)=>[...colony.skills,...additional[i]])
  assert.equal(new Set(names).size,23)
  for(const name of names) {
    const matches=examplesFor(name)
    assert.equal(matches.length===0,additional.flat().includes(name))
    for(const project of matches) assert.ok(project.links[0].url.startsWith('https://github.com/'))
    for(const neighbor of relatedTo(name)){
      assert.notEqual(neighbor,name)
      assert.ok(relatedTo(neighbor).has(name))
    }
  }
  for(const title of ['ShikshaSathi AI','ZUSTUDY','EligibleIQ'])
    assert.ok(examplesFor('React').some(p=>p.title===title))
  assert.ok(!relatedTo('React').has('Python'))
})

test('cable powers all six stops in sequence and reverses at any viewport height',()=>{
  for(const vh of [320,740,1080]) {
    const stops=[0,250,630,855,1200,1520]
    const span=stops.at(-1)
    const frames=[]
    for(let top=vh;top>=-span-vh;top-=4) frames.push(track(top,span,vh))
    assert.equal(frames[0].blend,0)
    assert.equal(frames.at(-1).blend,0)
    assert.equal(frames[0].progress,0)
    assert.equal(frames.at(-1).progress,1)
    for(let i=1;i<frames.length;i++) {
      const f=frames[i]
      assert.ok(f.progress>=frames[i-1].progress && f.blend>=0 && f.blend<=1)
      if(f.progress>0 && f.progress<1) assert.ok(Math.abs(f.blend-1)<1e-6)
    }
    for(const point of stops) {
      const top=.63*vh-point*(1+.24*vh/span)
      assert.ok(Math.abs(track(top,span,vh).distance-point)<.001)
    }
    for(let i=frames.length-1;i>=0;i--) assert.deepEqual(track(vh-i*4,span,vh),frames[i])
  }
})
