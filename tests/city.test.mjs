import test from 'node:test'
import assert from 'node:assert/strict'
import { projects } from '../src/data/projects.js'
import { districts,question,score,spending,reports } from '../src/data/districts.js'

test('eight distinct destinations preserve project source and live links',()=>{
  assert.deepEqual(Object.keys(districts).sort(),projects.map(p=>p.image).sort())
  assert.equal(new Set(Object.values(districts).map(d=>d[0])).size,8)
  assert.equal(projects.filter(p=>p.links.some(l=>l.text==='Live')).length,5)
  assert.ok(projects.every(p=>p.links.some(l=>l.text==='Code')))
})

test('multiplication has one correct option and a strict five second cutoff',()=>{
  for(let a=0;a<9;a++) for(let b=0;b<8;b++) for(let i=0;i<4;i++){
    const draws=[(a+.5)/9,(b+.5)/8,(i+.5)/4]
    const game={...question(()=>draws.shift()),end:5000}
    assert.equal(new Set(game.choices).size,4)
    assert.equal(game.choices.filter(x=>x===game.a*game.b).length,1)
    assert.match(score(game,game.answer,4999),/^Correct/)
    assert.match(score(game,game.answer,5000),/^Time/)
    assert.match(score(game,-1,3000),/^Almost/)
    assert.match(score({...game,end:Infinity},game.answer,500000),/^Correct/)
  }
})

test('spending chart handles zero, single categories and mixed amounts',()=>{
  assert.deepEqual(spending(0,0,0),{total:0,shares:[0,0,0]})
  assert.deepEqual(spending(0,400,0).shares,[0,100,0])
  assert.deepEqual(spending(500,300,200),{total:1000,shares:[50,30,20]})
})

test('all sample issue pins fit the ward',()=>{
  assert.equal(reports.length,3)
  for(const [label,street,status,x,y] of reports)
    assert.ok(label && street && status && x>=15 && x<=85 && y>=15 && y<=85)
})
