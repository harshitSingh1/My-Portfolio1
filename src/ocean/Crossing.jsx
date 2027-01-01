import { useEffect, useRef } from 'react'
import { currentAfter, environment } from './environment'
import { subscribeDepth } from './depth'

// Sample the same volume on the way up and down. No timers or scroll interception.
export default function Crossing({ paused }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let current = 0, progress = 0, y = null, flow = 0, frame, last = performance.now()
    let decayTime = last
    const settle = now => {
      flow = currentAfter(flow, 0, Math.max(0,now-decayTime), innerHeight)
      decayTime = now
      render()
    }
    const render = () => {
      cancelAnimationFrame(frame)
      const d = current
      if (paused || reduced.matches || progress <= 0) {
        canvas.hidden = true
        return
      }
      if (Math.abs(flow) > .01) frame = requestAnimationFrame(settle)
      else flow = 0
      canvas.hidden = false
      const w = Math.min(navigator.connection?.saveData || navigator.hardwareConcurrency<=4 ? 760 : 1200,innerWidth)
      const h = Math.round(innerHeight * w / innerWidth)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.clearRect(0,0,w,h)
      environment(ctx,w,h,progress,y*w/innerWidth,flow)
      if (d >= 1) return
      const strength = Math.sin(d*Math.PI)
      const crest = h*((w<h ? .2 : .30) - d*.86)
      const water = ctx.createLinearGradient(0,crest,0,h)
      water.addColorStop(0,`rgba(91,238,255,${.42*strength})`)
      water.addColorStop(.23,`rgba(0,135,172,${.25*strength})`)
      water.addColorStop(1,`rgba(0,23,46,${.5*strength})`)
      ctx.fillStyle = water
      ctx.fillRect(0,crest,w,h-crest)
      // Sunlit ripples viewed from below, with progressively narrower spacing.
      for (let row = 0; row < 26; row++) {
        const z = 1 + row*.13
        const level = crest + h*.12/z
        ctx.beginPath()
        for (let x=0;x<=w+4;x+=4) {
          const u = x/w*z
          const wave = Math.sin(19*u+d*12+row*.25)+.5*Math.sin(39*u-d*8)
          ctx.lineTo(x,level+wave*12/z)
        }
        ctx.strokeStyle = `rgba(177,252,255,${strength*.45/z})`
        ctx.lineWidth = 3/z
        ctx.stroke()
      }
      // Project buoyant bubbles through a moving perspective camera.
      const focal = Math.max(w,h)*.8
      for (let i=0; i<(w<600?48:100);i++) {
        const z = 1.5 + (i*31%79)/22 - d*.85
        const scale = focal/z
        const x = w*.5 + ((i*47%101/100-.5)*3+Math.sin(i+d*9)*.04)*scale
        const y = h*.5 + ((i*67%103/100-.5)*3 + 1.4-d*4)*scale
        const r = Math.max(.9,scale*(.003+i%5*.002))
        if (y < crest || y > h+r || x < -r || x > w+r) continue
        ctx.strokeStyle = `rgba(183,249,255,${strength*.62})`
        ctx.lineWidth = Math.max(.7,r*.09)
        ctx.beginPath()
        ctx.arc(x,y,r,0,Math.PI*2)
        ctx.stroke()
        ctx.strokeStyle = `rgba(255,255,255,${strength})`
        ctx.beginPath()
        ctx.arc(x,y,r*.72,3.6,4.7)
        ctx.stroke()
      }
    }
    const stop = subscribeDepth(state => {
      const now = performance.now()
      flow = currentAfter(flow, y == null ? 0 : state.y-y, Math.min(40, now-last), innerHeight)
      decayTime = last = now
      current = state.dive
      progress = state.progress
      y = state.y
      render()
    })
    reduced.addEventListener('change',render)
    return () => {cancelAnimationFrame(frame); stop(); reduced.removeEventListener('change',render)}
  },[paused])
  return <canvas ref={ref} hidden style={{position:"fixed", inset:0, width:"100%", height:"100%", pointerEvents:"none", zIndex:14}} className="crossing" aria-hidden="true" />
}
