import { fire, flight, strike, warningDelay } from './school'

function drawBubble(ctx, x, y, radius, color) {
  ctx.beginPath()
  ctx.arc(x,y,radius,0,Math.PI*2)
  ctx.strokeStyle = color
  ctx.stroke()
}

function animateShot(ctx, shot, now) {
  const elapsed = now-shot.start
  const fish = shot.target
  if (elapsed < flight) {
    const t = elapsed/flight
    const dx = fish.x+shot.missX-shot.x
    const dy = fish.y+shot.missY-shot.y
    ctx.translate(shot.x,shot.y)
    ctx.rotate(Math.atan2(dy,dx))
    const x = Math.hypot(dx,dy)*t
    ctx.lineCap = 'round'
    ctx.shadowColor = '#22ebff'
    ctx.shadowBlur = 9
    if (elapsed < 70) drawBubble(ctx,0,0,6+t*18,'#fff7bb')
    const trail = ctx.createLinearGradient(x-48,0,x,0)
    trail.addColorStop(0,'#02bfff00')
    trail.addColorStop(1,'#25faff')
    ctx.strokeStyle = trail
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(Math.max(0,x-48),0)
    ctx.lineTo(x,0)
    ctx.stroke()
    ctx.fillStyle = '#fffce3'
    ctx.beginPath()
    ctx.ellipse(x,0,8,2.5,0,0,Math.PI*2)
    ctx.fill()
    return true
  }
  if (!shot.impact) {
    shot.impact = {x:fish.x+shot.missX,y:fish.y+shot.missY}
    strike(fish,shot,now)
  }
  const progress = (elapsed-flight)/120
  if (progress >= 1) return false
  ctx.globalAlpha = 1-progress
  const {x,y} = shot.impact
  drawBubble(ctx,x,y,5+progress*20,shot.hit ? fish.color : '#adeaff')
  if (shot.hit) {
    ctx.fillStyle = fish.color
    for (let i=0;i<8;i++) {
      const angle = i*Math.PI/4
      ctx.fillRect(x+Math.cos(angle)*25*progress,y+Math.sin(angle)*25*progress,3,3)
    }
  }
  return true
}

export function splash(ctx, fish, now) {
  const t = (now-fish.diedAt)/3000
  if (t >= 1) return
  ctx.save()
  ctx.globalAlpha = 1-t
  ctx.fillStyle = fish.color
  ctx.strokeStyle = '#ffffff99'
  const radius = 1-Math.exp(-10*t)
  for (let i=0;i<22;i++) {
    const angle = i*2.4+fish.phase
    const spread = (16+i%6*7)*radius
    const x = fish.x+Math.cos(angle)*spread
    const y = fish.y+Math.sin(angle)*spread-48*t
    ctx.beginPath()
    ctx.ellipse(x,y,(2+i%4)*(1-t),1.5*(1-t),angle,0,Math.PI*2)
    ctx.fill()
    if (i%4===0) ctx.stroke()
  }
  ctx.restore()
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
    const visible = school.filter(f => f.diedAt == null && f.alpha > .65 && f.x>10 && f.x<width-10 && f.y>waterline+10 && f.y<innerHeight-10)
    const avoid = [...margins]
    ctx.save()
    if (active) {
      const pip = {
        x:bounds.left+bounds.width/2, y:bounds.top+bounds.height/2,
        hull:bounds.width*.32, range:(bounds.width*.32+Math.min(195,width*.30)) * (node.closest('.docked') ? 1.25 : 1),
      }
      avoid.push({left:pip.x-pip.hull,right:pip.x+pip.hull,top:pip.y-pip.hull,bottom:pip.y+pip.hull})
      if (now >= nextShot && !shot) {
        shot = fire(pip,visible,now)
        if (shot) {
          nextShot = now+310
          node.dispatchEvent(new CustomEvent('subo-fire', {bubbles:true,
            detail:{x:shot.target.x+shot.missX,y:shot.target.y+shot.missY}}))
        }
      }
      if (shot) {
        ctx.save()
        ctx.setLineDash([3,10])
        drawBubble(ctx,pip.x,pip.y,pip.range,'#9efff54d')
        ctx.restore()
        ctx.save()
        if (!animateShot(ctx,shot,now)) shot = null
        ctx.restore()
      }
    } else {
      shot = null
      if (talk && !talk.idle) talk = null
    }
    ctx.restore()

    if (talk && now>=talk.until) talk = null
    if (active && now>=warnAt) {
      talk = {idle:false,until:now+2500,words:["don't go near SUBO",'SUBO shoots us']}
      warnAt = now+warningDelay()
    } else if (!talk && now>=idleAt) {
      talk = {idle:true,until:now+2400,words:['move cursor','feed us']}
      idleAt = Infinity
    }
    if (!talk) return
    ctx.save()
    let count = 0
    for (const f of visible) {
      if (f.diedAt != null) continue
      if (speak(ctx,f,talk.words[count],width,waterline,avoid)) count++
      if (count===2) break
    }
    ctx.restore()
  }
  return {draw,reset,moved}
}
