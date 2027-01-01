import { useEffect, useRef } from 'react'

export function Whale() {
  return <svg className="memory-whale" viewBox="0 0 600 200" aria-hidden="true">
    <defs>
      <linearGradient id="whale-skin" x2="0" y2="1">
        <stop stopColor="#65f4ea"/><stop offset=".28" stopColor="#15537e"/><stop offset=".68" stopColor="#0b244d"/><stop offset="1" stopColor="#9c93ff"/>
      </linearGradient>
    </defs>
    <g fill="url(#whale-skin)" stroke="#9ffaff" strokeWidth="1.5">
      <path d="M92 95Q180 95 250 60Q272 46 268 30Q293 33 308 48C426 16 577 46 581 95Q579 133 484 145C325 171 248 101 92 106Q56 146 8 137Q45 110 67 99Q30 83 17 48Q69 51 92 95Z"/>
      <path d="M407 112Q355 176 246 181Q296 152 327 115"/>
    </g>
    <path d="M472 111Q528 121 579 99M481 118Q508 144 559 122M455 118Q486 146 521 136" stroke="#87e9ff" fill="none"/>
    <circle cx="450" cy="100" r="5" fill="#fcffce"/>
    {Array.from({length:58},(_,i)=><circle key={i} cx={145+i*7} cy={93-33*Math.sin(i/58*Math.PI)+Math.sin(i*19)*10} r={1+i%3} fill="#98ffff"/>)}
  </svg>
}

export function Crystal() {
  return <svg className="memory-crystal" viewBox="0 0 240 180" aria-hidden="true">
    {[-38,38,0].map(a=><g key={a} transform={'rotate('+a+' 120 140)'} stroke="#d3f4ff" strokeWidth="1.5">
      <path d="M120 153 91 63 120 18 149 63Z" fill="#424da5"/>
      <path d="M91 63 120 18 112 76 120 153Z" fill="#6aece9"/>
      <path d="M112 76 149 63 120 18Z" fill="#daaaff"/>
      <path d="M112 76 149 63 120 153Z" fill="#7894ff"/>
    </g>)}
  </svg>
}

export function Trail() {
  const ref=useRef(null)
  useEffect(()=>{
    const canvas=ref.current
    const root=canvas.parentElement
    const ctx=canvas.getContext('2d')
    if(!ctx) return
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let points=[],frame,previous=0
    function draw(t) {
      frame=null
      ctx.clearRect(0,0,canvas.width,canvas.height)
      if(reduced.matches || root.closest('[data-paused=true]')) {points=[];return}
      points=points.filter(p=>t-p.t<850)
      for(const p of points) {
        const u=Math.max(0,(t-p.t)/850)
        ctx.globalAlpha=(1-u)**2
        ctx.beginPath()
        ctx.fillStyle=p.color
        ctx.shadowBlur=9
        ctx.shadowColor=p.color
        ctx.arc(p.x+p.dx*u,p.y+p.dy*u,Math.max(.1,p.r*(1-u)),0,7)
        ctx.fill()
      }
      if(points.length) frame=requestAnimationFrame(draw)
    }
    function shine(e) {
      const t=performance.now()
      const button=e.target.closest('button')
      const burst=e.type==='click'
      if(reduced.matches || (burst && !button) || (!burst && t-previous<22)) return
      previous=t
      const rect=root.getBoundingClientRect()
      const w=root.clientWidth,h=root.clientHeight
      if(canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h}
      const b=burst?button.getBoundingClientRect():null
      const x=(burst?b.left+b.width/2:e.clientX)-rect.left
      const y=(burst?b.top+b.height*.42:e.clientY)-rect.top
      for(let i=0;i<(burst?42:2);i++){
        const angle=i*2.4,r=burst?55+Math.random()*110:12
        points.push({x,y,t,r:1+Math.random()*3,dx:Math.sin(angle)*r,dy:Math.cos(angle)*r-24,
          color:i%2?'#91fff7':'#d7b3ff'})
      }
      points=points.slice(-130)
      if(!frame) frame=requestAnimationFrame(draw)
    }
    root.addEventListener('pointermove',shine)
    root.addEventListener('click',shine)
    return ()=>{
      cancelAnimationFrame(frame)
      root.removeEventListener('pointermove',shine)
      root.removeEventListener('click',shine)
    }
  },[])
  return <canvas ref={ref} className="garden-trail" aria-hidden="true"/>
}
