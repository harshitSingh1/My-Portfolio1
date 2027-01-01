import { mark,meal,snapshot } from '../ocean/ledger'
import { experiments } from '../ocean/experiments'
import { oceanLife, markings } from '../ocean/life'
import { conditions } from '../ocean/conditions'
import { subscribeDepth } from '../ocean/depth'
import { useEffect, useRef, useState } from 'react'
import { currentAfter } from '../ocean/environment'
import { fishColors, foodColors, respawn, steer, swim } from '../ocean/school'

import { fishEffects, splash } from '../ocean/fishEffects'

function paint(ctx, f, time) {
  const beat = Math.sin(time * .016 + f.phase) * (2 + f.speed / 60)
  ctx.save()
  ctx.translate(f.x, f.y)
  if(f.golden) {ctx.shadowColor='#ffcf37'; ctx.shadowBlur=12}
  ctx.rotate(f.angle)
  ctx.scale(f.scale, Math.cos(f.angle) < 0 ? -f.scale : f.scale)
  const swell=f.puff>time ? 2.55 : f.full>time ? 1.5 : 1
  ctx.scale(1,swell)
  ctx.fillStyle = f.color
  ctx.strokeStyle = '#06273e99'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(-7,0)
  ctx.lineTo(-17,beat-5)
  ctx.lineTo(-15,beat)
  ctx.lineTo(-17,beat+5)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-10,0)
  ctx.bezierCurveTo(-3,-7,8,-7,12,0)
  ctx.bezierCurveTo(8,6,-3,6,-10,0)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#e6fffecc'
  ctx.beginPath()
  ctx.ellipse(0,1,7,1.25,0,0,Math.PI*2)
  ctx.fill()
  markings(ctx,f,beat)
  ctx.fillStyle = '#06243c'
  ctx.beginPath()
  ctx.ellipse(7,-1,1.55,f.sleep ? .45 : 1.55,0,0,Math.PI*2)
  ctx.fill()
  ctx.restore()
}

export default function SmallFishSwarm({ firstFeed }) {
  const [allow,setAllow]=useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let previousY = scrollY, flow = 0
    let width, height, frame, last = 0, lastFeed = -Infinity
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const food = []
    let pellet = 0
    const effects = fishEffects()
    let stats, margins = [], dirty = true, waterline = 0, lane
    function invalidate() { dirty = true }
    function measure() {
      dirty = false
      stats=document.querySelector('.career-numbers')?.getBoundingClientRect()
      const surface = document.querySelector('.seascape')?.getBoundingClientRect()
      waterline = Math.min(height*.46,Math.max(72, surface ? surface.top + surface.height * .34 : 0))
      // Give the shoal an open swimming lane on narrow, text-heavy scenes.
      const about = document.querySelector('#about')?.getBoundingClientRect()
      lane = undefined
      if (width < 901) {
        if (about?.top <= 90 && about.bottom > height * .7) lane = Math.max(105, about.top + 172)
        else if (waterline > 72) lane = waterline + 68
      }
      const content = '.subo-panel,.surface-copy,.surface-foot,.sunlight-copy,.career-numbers,.dive-path,.archive,.transmitter,.station header,.station footer,.reef-record,.reef header,.specimens-deep span,#glow-record,.twilight header h2,.glow h2,.ruins h2,.reef-map button span:last-child'
      margins = Array.from(document.querySelectorAll(content), el => el.getBoundingClientRect())
        .filter(r => r.bottom > 0 && r.top < height)
    }
    const compact=innerWidth<700 || navigator.connection?.saveData || navigator.hardwareConcurrency<=4
    let slow=0,interval=compact?32:16
    const school = Array.from({length:compact ? 14 : 24}, (_,i) => {
      const golden=i===9 && Math.random()<.18
      const group = i % 2
      const cruise = 48 + Math.random()*32
      return {
        x:innerWidth * (group ? .59 : .31) + Math.random()*130-65,
        y:innerHeight * (innerWidth < 901 ? .34 : group ? .52 : .84) + Math.random()*64-32,
        angle:group ? Math.PI : 0, group, cruise, speed:cruise,
        phase:i * 2.4, scale:1.06 + Math.random()*.46, golden, color:golden ? "#ffd447" : fishColors[i%fishColors.length],
      }
    })

    const life=oceanLife(school)
    let perch=null,bait
    function forget(){bait=null}
    function gather(event) {
      perch={node:event.detail,until:performance.now()+4500}
    }
    const sky=conditions()
    const lab=experiments(food,foodColors)
    let depth=0
    const stop=subscribeDepth(s=>{depth=s.progress})
    function resize() {
      const scale = Math.min(devicePixelRatio,compact?1:1.5)
      invalidate()
      width = innerWidth
      height = innerHeight
      canvas.width = width * scale
      canvas.height = height * scale
      ctx.setTransform(scale,0,0,scale,0,0)
      for (const f of school) {
        f.x = Math.min(width-30, f.x)
        f.y = Math.min(height-30, f.y)
      }
    }

    function feed(event) {
      if ((reduced.matches && !allow) || document.hidden) return
      effects.moved(performance.now())
      if(event.type==='pointermove') forget()
      if (life.input(event)) return
      if (event.clientY < 72 || event.target.closest?.('input,textarea,dialog,.expedition') || (event.type==='click' && event.target.closest?.('button,a,summary'))) return
      if(school.some(f=>f.diedAt==null && f.alpha>.3 && Math.hypot(f.x-event.clientX,f.y-event.clientY)<125))
        bait={x:event.clientX,y:event.clientY,t:performance.now()}
      else bait=null
      if (event.type === 'pointermove' && (event.pointerType === 'touch' || event.timeStamp-lastFeed < 80)) return
      lastFeed = event.timeStamp
      if (food.length >= 18) food.shift()
      food.push({x:event.clientX, y:event.clientY, born:performance.now(), color:foodColors[pellet++ % foodColors.length]})
    }

    function draw(now) {
      frame = requestAnimationFrame(draw)
      if (now-last < interval) return
      slow=now-last>interval*1.65?slow+1:Math.max(0,slow-1)
      if(slow>8){interval=Math.min(48,interval+16);slow=0}
      const dt = Math.min(.06,(now-last)/1000)
      last = now
      flow = currentAfter(flow, scrollY-previousY, dt*1000, height)
      previousY = scrollY
      if (dirty) measure()
      ctx.clearRect(0,0,width,height)
      ctx.save()
      ctx.globalAlpha=1
      sky(ctx,now,width,height,waterline,depth)
      ctx.restore()
      lab.draw(ctx,now,width,height,waterline)
      life.frame(ctx,now,width,height,waterline,depth)
      if(snapshot().fed>=8 && !school[9].golden) Object.assign(school[9],{golden:true,kind:'gold',color:'#ffcf37'})
      if(snapshot().fed>=8 && school[9].diedAt==null){
        const mate=school.find(f=>f.kind==='clown' && !f.hidden)
        if(mate) school[9].goal={x:mate.x+34,y:mate.y+20,speed:155}
      }
      if(bait && now-bait.t>=2000 && now-bait.t<7000){
        mark('secrets','fishing')
        school.slice(0,7).forEach((f,i)=>{
          f.goal={x:bait.x+44*Math.cos(i*2.4),y:bait.y+44*Math.sin(i*2.4),speed:170}
        })
      }
      if(perch && (now>perch.until || !perch.node.isConnected)) perch=null
      if(perch) {
        const box=perch.node.getBoundingClientRect()
        if(box.bottom>0 && box.top<height) {
          let count=0
          for(const fish of school) {
            if(fish.hidden || fish.diedAt!=null || fish.fleeUntil>now) continue
            const side=count%2 ? 1 : -1
            fish.goal={x:Math.max(20,Math.min(width-20,box.left+box.width/2+side*(38+count*6))),
              y:Math.max(waterline+15,box.top+16+Math.sin(now*.002+count)*15),speed:245}
            if(++count===5) break
          }
        }
      }
      while (food.length && now-food[0].born > 5500) food.shift()
      ctx.save()
      ctx.globalAlpha=1
      ctx.lineWidth=1.4
      ctx.shadowBlur=7
      for (const p of food) {
        ctx.shadowColor=p.color
        p.y += dt*(p.y<waterline+15 ? 280 : 24)
        p.x += dt*6*Math.sin((now-p.born)*.004)
        ctx.beginPath()
        ctx.arc(p.x,p.y,5,0,Math.PI*2)
        ctx.fillStyle = p.color
        ctx.fill()
        ctx.strokeStyle = '#fffbe5'
        ctx.stroke()
      }
      ctx.restore()
      for (const f of school) {
        if (f.diedAt != null && !respawn(f,now,width,height,waterline)) {
          const age = now-f.diedAt
          splash(ctx,f,now)
          if (age < 3000) {
            ctx.globalAlpha = f.alpha*(1-age/3000)
            paint(ctx,{...f,y:f.y+age*.012,angle:f.angle+Math.min(1,age/480)*Math.PI}, f.diedAt)
            ctx.globalAlpha = 1
          }
          continue
        }
        if (f.hidden) {f.alpha=0;continue}
        if (f.pursuit?.until>now && f.y>waterline+18) {
          swim(f,f.pursuit.x-f.x,f.pursuit.y-f.y,250,dt)
        } else if (f.shelterUntil>now && now>f.fleeUntil) {
          swim(f,54-f.x,height-55-f.y,256,dt)
        } else {
          const step=f.full>now ? dt*.58 : dt
          if (f.goal && !(food.length && f.group===0 && !f.golden) && !(f.fleeUntil>now) && !food.some(p=>Math.hypot(f.x-p.x,f.y-p.y)<38)) {
            const dx=f.goal.x-f.x,dy=f.goal.y-f.y
            swim(f,dx,dy,Math.min(f.goal.speed,Math.hypot(dx,dy)*4),step)
          } else {
            const before=food.length
            steer(f,school,food,width,height,now,step,lane)
            if(food.length<before) meal()
          }
        }
        // Current pushes the school while the fish pitch into the flow.
        f.y = Math.max(waterline, Math.min(height-8, f.y-flow*dt*92*f.scale))
        const nearContent = margins.some(r => f.x > r.left-12 && f.x < r.right+12 && f.y > r.top-10 && f.y < r.bottom+10)
        const opacity = f.hideUntil>now || f.y < waterline ? 0 : nearContent ? .56 : 1
        f.alpha = (f.alpha ?? 0) + (opacity - (f.alpha ?? 0)) * Math.min(1,dt*10)
        if(f.alpha>.5 && f.x>0 && f.x<width && f.y>waterline && f.y<height) mark('species',f.kind)
        if (f.alpha > .02) {
          ctx.globalAlpha = f.alpha
          paint(ctx,{...f, angle:f.angle+flow*.34*Math.cos(f.angle)},now)
        }
        ctx.globalAlpha = 1
      }
      effects.draw(ctx,now,school,width,waterline,margins)
      if(stats && stats.bottom>0 && stats.top<height)
        ctx.clearRect(stats.left,stats.top,stats.width,stats.height)
    }
    function sync() {
      effects.reset(performance.now())
      cancelAnimationFrame(frame)
      if (!document.hidden && (!reduced.matches || allow)) frame = requestAnimationFrame(draw)
      else ctx.clearRect(0,0,width,height)
    }
    window.addEventListener('scroll',forget)
    window.addEventListener('reef-pick',gather)
    window.addEventListener('ocean-experiment',lab.run)
    window.addEventListener('subo-scan',life.scan)
    window.addEventListener('subo-fire',life.repair)
    window.addEventListener('scroll',life.wake)
    window.addEventListener('keydown',life.wake)
    resize()
    sync()
    const observer = new ResizeObserver(invalidate)
    observer.observe(document.querySelector('main'))
    reduced.addEventListener('change',sync)
    window.addEventListener('scroll',invalidate,{passive:true})
    window.addEventListener('resize',resize)
    if (firstFeed.current) {
      feed(firstFeed.current)
      firstFeed.current = null
    }
    window.addEventListener('pointermove',feed)
    window.addEventListener('click',feed)
    document.addEventListener('visibilitychange',sync)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      stop()
      window.removeEventListener('scroll',forget)
      window.removeEventListener('reef-pick',gather)
      window.removeEventListener('ocean-experiment',lab.run)
      window.removeEventListener('subo-scan',life.scan)
      window.removeEventListener('subo-fire',life.repair)
      window.removeEventListener('scroll',life.wake)
      window.removeEventListener('keydown',life.wake)
      reduced.removeEventListener('change',sync)
      window.removeEventListener('scroll',invalidate)
      window.removeEventListener('resize',resize)
      window.removeEventListener('pointermove',feed)
      window.removeEventListener('click',feed)
      document.removeEventListener('visibilitychange',sync)
    }
  },[allow, firstFeed])
  return <><button className="fish-toggle" aria-pressed={allow} onClick={()=>setAllow(v=>!v)}>{allow?"Hide fish":"Show fish"}</button><canvas className="fish-school" style={{position:"fixed",inset:0,width:"100vw",height:"100%",zIndex:28,pointerEvents:"none"}} aria-hidden="true" ref={ref}/></>
}
