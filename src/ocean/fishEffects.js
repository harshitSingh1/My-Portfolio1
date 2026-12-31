import { fire, warningDelay } from './school'

function drawBubble(ctx, x, y, radius, color) {
  ctx.beginPath()
  ctx.arc(x,y,radius,0,Math.PI*2)
  ctx.strokeStyle = color
  ctx.stroke()
}

function animateShot(ctx, shot, now) {
  const elapsed = now-shot.start
  const fish = shot.target
  if (elapsed < 250) {
    const t = elapsed/250
    const x = shot.x+(fish.x+shot.missX-shot.x)*t
    const y = shot.y+(fish.y+shot.missY-shot.y)*t
    const trail = ctx.createLinearGradient(shot.x,shot.y,x,y)
    trail.addColorStop(0,'#86faff11')
    trail.addColorStop(1,'#96faff')
    ctx.strokeStyle = trail
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(shot.x,shot.y)
    ctx.lineTo(x,y)
    ctx.stroke()
    drawBubble(ctx,x,y,5,'#edffff')
    return true
  }
  if (!shot.impact) {
    shot.impact = {x:fish.x+shot.missX,y:fish.y+shot.missY}
    if (shot.hit) {
      fish.fleeUntil = now+720
      fish.sourceX = shot.x
      fish.sourceY = shot.y
    }
  }
  const progress = (elapsed-250)/440
  if (progress >= 1) return false
  ctx.globalAlpha = 1-progress
  const {x,y} = shot.impact
  drawBubble(ctx,x,y,5+progress*20,shot.hit ? '#ffcb83' : '#adeaff')
  if (shot.hit) {
    for (let i=0;i<7;i++) {
      drawBubble(ctx,x+Math.cos(i*2.4)*32*progress,y+Math.sin(i*2.4)*32*progress,2+i%3,'#ccffff')
    }
  }
  return true
}

function speak(ctx, fish, words, width, waterline, margins) {
  ctx.font = '600 12px system-ui,sans-serif'
  const w = Math.ceil(ctx.measureText(words).width)+22
  const x = Math.min(width-w-8,Math.max(8,fish.x-w/2))
  for (const y of [fish.y-49,fish.y+19]) {
    if (y < waterline || y+30 > innerHeight) continue
    const rect = {left:x-4,right:x+w+4,top:y-4,bottom:y+33}
    if (margins.some(r => rect.left<r.right && rect.right>r.left && rect.top<r.bottom && rect.bottom>r.top)) continue
    ctx.strokeStyle = '#abfff3'
    ctx.fillStyle = '#031e32f5'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(fish.x,fish.y+(y<fish.y ? -7 : 7))
    ctx.lineTo(Math.min(x+w-10,Math.max(x+10,fish.x)),y+14)
    ctx.stroke()
    ctx.beginPath()
    ctx.roundRect(x,y,w,29,14)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#edfffd'
    ctx.fillText(words,x+11,y+19)
    margins.push(rect)
    return true
  }
  return false
}

export function fishEffects() {
  let idleAt, warnAt, nextShot = 0, shot, talk
  function reset(now) {
    idleAt = now+3000
    warnAt = now+warningDelay()
    talk = shot = null
  }
  function moved(now) {
    idleAt = now+3000
    if (talk?.idle) talk = null
  }
  function draw(ctx, now, school, width, waterline, margins) {
    const node = document.querySelector('.pip-position')
    const bounds = node?.getBoundingClientRect()
    const active = bounds && getComputedStyle(node).visibility !== 'hidden'
    const visible = school.filter(f => f.alpha > .65 && f.x>10 && f.x<width-10 && f.y>waterline+10 && f.y<innerHeight-10)
    const avoid = [...margins]
    ctx.save()
    if (active) {
      const pip = {
        x:bounds.left+bounds.width/2, y:bounds.top+bounds.height/2,
        hull:bounds.width*.32, range:bounds.width*.32+Math.min(155,width*.24),
      }
      avoid.push({left:pip.x-pip.hull,right:pip.x+pip.hull,top:pip.y-pip.hull,bottom:pip.y+pip.hull})
      if (now >= nextShot && !shot) {
        shot = fire(pip,visible,now)
        if (shot) nextShot = now+1750
      }
      if (shot) {
        ctx.save()
        ctx.setLineDash([3,10])
        drawBubble(ctx,pip.x,pip.y,pip.range,'#9efff54d')
        ctx.restore()
        if (!animateShot(ctx,shot,now)) shot = null
      }
    } else {
      shot = null
      if (talk && !talk.idle) talk = null
    }
    ctx.restore()

    if (talk && now>=talk.until) talk = null
    if (active && now>=warnAt) {
      talk = {idle:false,until:now+2500,words:["don't go near PIP",'PIP shoots us']}
      warnAt = now+warningDelay()
    } else if (!talk && now>=idleAt) {
      talk = {idle:true,until:now+2400,words:['move cursor','feed us']}
      idleAt = Infinity
    }
    if (!talk) return
    ctx.save()
    let count = 0
    for (const f of visible) {
      if (speak(ctx,f,talk.words[count],width,waterline,avoid)) count++
      if (count===2) break
    }
    ctx.restore()
  }
  return {draw,reset,moved}
}
