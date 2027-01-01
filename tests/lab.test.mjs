import test from 'node:test'
import assert from 'node:assert/strict'
import { commands,respond,experiments } from '../src/data/commands.js'
import { experiments as createLab } from '../src/ocean/experiments.js'

test('all eleven visual commands have shortcuts and normalize input',()=>{
  assert.equal(Object.keys(experiments).length,11)
  for(const name of Object.keys(experiments)) {
    assert.ok(commands.includes(name))
    assert.equal(respond(' '+name.toUpperCase().replace(' ','   ')+' ').effect,name)
  }
  assert.ok(respond('git log').links[0][1].includes('feature/digital-ocean'))
  assert.ok(respond('sudo hire harshit').links[0][1].startsWith('mailto:'))
  assert.equal(respond('clear'),null)
  assert.equal(respond('resume').links.length,2)
  assert.match(respond('nautilus').lines[1],/abyss/)
  assert.equal(respond('view project 1').lines[0],'ShikshaSathi AI')
  assert.equal(respond('constructor').effect,undefined)
})

test('feed is a single shower and reset clears food and effects',()=>{
  const pellets=[]
  const lab=createLab(pellets,['red','green'])
  const draw=()=>lab.draw({},performance.now(),360,640,72)
  lab.run({detail:'feed'})
  draw()
  draw()
  assert.equal(pellets.length,18)
  assert.ok(pellets.every(p=>p.x>0 && p.x<360 && p.y>=72 && p.y<640))
  lab.run({detail:'matrix'})
  lab.run({detail:'reset'})
  draw()
  assert.equal(pellets.length,0)
})
