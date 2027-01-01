import { mark } from './ledger'
// A free throw uses screen coordinates. The dock remains in normal layout.
export function coast(p,dt,w,h) {
  for (const [key,speed,limit] of [['x','vx',w],['y','vy',h]]) {
    const r=Math.min(p.r,limit/2)
    const value=p[key]+p[speed]*dt
    p[key]=Math.max(r,Math.min(limit-r,value))
    p[speed]*=Math.exp(-1.8*dt)*(value===p[key]?1:-.58)
  }
}

export function pilot(node,button,state,wake) {
  const shell=button.parentElement
  const badge=node.querySelector('.subo-mood')
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const controller=new AbortController()
  const on=(el,type,fn,capture=false)=>el.addEventListener(type,fn,{signal:controller.signal,capture})
  const icons={rebel:"Break time!",dance:'♫',coffee:'☕',hello:'👋',sleep:'Z z z',panic:'!',dizzy:'✧ ᵕ ✧',read:'👓',code:'</>',win:'✦',mail:'✉',spin:'★',hot:'Cooling…'}
  let throws=[],refuseUntil=0
  let p,frame,down,ignore=false,timeout,idle,previous=scrollY,stamp=performance.now(),clicks=0,clicked=0
  const enabled=()=>!state.still && !media.matches
  function mood(name,duration=1600) {
    clearTimeout(timeout)
    state.mood=enabled()?name:''
    node.dataset.mood=state.mood
    badge.textContent=icons[state.mood] || ''
    wake()
    if(duration && state.mood) timeout=setTimeout(()=>mood('',0),duration)
  }
  function activity() {
    if(state.mood==='sleep') mood('')
    clearTimeout(idle)
    idle=setTimeout(()=>{if(!state.inspect && !p) mood('sleep',0)},14000)
  }
  function home() {
    cancelAnimationFrame(frame)
    if(down && button.hasPointerCapture(down.id)) button.releasePointerCapture(down.id)
    down=p=null
    shell.style.translate=''
    delete node.dataset.free
  }
  function show() {
    shell.style.translate=(p.x-p.ox)+'px '+(p.y-p.oy)+'px'
    node.dataset.free='yes'
  }
  function glide(now) {
    if(!p || !enabled() || !node.classList.contains('docked')) return home()
    const age=now-p.start
    if(age>2450) return home()
    if(age<1450) coast(p,Math.min(.04,(now-p.last)/1000),innerWidth,innerHeight)
    else {
      p.from ??= [p.x,p.y]
      const t=1-(1-(age-1450)/1000)**3
      p.x=p.from[0]+(p.ox-p.from[0])*t
      p.y=p.from[1]+(p.oy-p.from[1])*t
    }
    p.last=now
    show()
    frame=requestAnimationFrame(glide)
  }
  on(button,'pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return
    ignore=false
    activity()
    if(performance.now()<refuseUntil || !enabled() || state.inspect || !node.classList.contains('docked')) return
    cancelAnimationFrame(frame)
    const box=shell.getBoundingClientRect()
    const x=box.left+box.width/2,y=box.top+box.height/2
    down={id:e.pointerId,x:e.clientX,y:e.clientY,cx:x,cy:y,last:e.timeStamp}
    p={x,y,ox:p?.ox??x,oy:p?.oy??y,r:box.width/2,vx:0,vy:0}
    button.setPointerCapture(e.pointerId)
  })
  on(button,'pointermove',e=>{
    if(down?.id!==e.pointerId) return
    const dx=e.clientX-down.x,dy=e.clientY-down.y
    if(!ignore && Math.hypot(dx,dy)<6) return
    ignore=true
    const dt=Math.max(8,e.timeStamp-down.last)/1000
    const x=down.cx+dx,y=down.cy+dy
    const velocity=v=>Math.max(-2100,Math.min(2100,v/dt))
    p.vx=.35*p.vx+.65*velocity(x-p.x)
    p.vy=.35*p.vy+.65*velocity(y-p.y)
    p.x=x
    p.y=y
    coast(p,0,innerWidth,innerHeight)
    down.last=e.timeStamp
    show()
  })
  on(button,'pointerup',e=>{
    if(down?.id!==e.pointerId) return
    if(!ignore) return home()
    if(e.timeStamp-down.last>100) p.vx=p.vy=0
    down=null
    p.start=p.last=performance.now()
    throws=[...throws.filter(t=>p.start-t<15000),p.start]
    if(throws.length>=3){
      throws=[]
      refuseUntil=p.start+5600
      mark('secrets','rebel')
      mood('rebel',5600)
    }
    frame=requestAnimationFrame(glide)
  })
  on(button,'lostpointercapture',()=>{if(down) home()})
  on(button,'pointercancel',home)
  on(button,'click',e=>{
    if(ignore && e.detail) {
      e.stopPropagation()
      e.preventDefault()
      ignore=false
      return
    }
    home()
    clicks=e.timeStamp-clicked<700?clicks+1:1
    clicked=e.timeStamp
    if(clicks>=3) mood('dizzy')
  },true)
  on(window,'resize',home)
  on(window,'blur',home)
  on(window,'keydown',e=>{activity(); if(e.key==='Escape') home()})
  on(window,'pointermove',activity)
  on(window,'scroll',()=>{
    const now=performance.now()
    if(Math.abs(scrollY-previous)>Math.max(36,(now-stamp)*2.7)) mood('panic',600)
    if(previous>0 && scrollY<=0) mood('spin')
    previous=scrollY
    stamp=now
    activity()
    if(p) home()
  })
  function link(e) {
    const href=e.target.closest?.('a')?.href || ''
    if(/resume|résumé/i.test(href)) mood('read',2600)
    if(/github\.com/i.test(href)) mood('code',2200)
  }
  on(document,'pointerover',link)
  on(document,'focusin',link)
  on(document,'click',link)
  on(node,'subo-zone',e=>{
    if(e.detail==='achievements') mood('win',2300)
    if(e.detail==='contact') mood('mail',3200)
  })
  on(window,'ocean-experiment',e=>{
    const action=e.detail
    if(action==='subo sleep') mood('sleep',12000)
    if(action==='subo dance') mood('dance',8000)
    if(action==='coffee') mood('coffee',7200)
    if(action==='reset') {home();mood('');activity()}
  })
  on(node,'subo-hot',()=>mood('hot',2600))
  on(node,'subo-chase',()=>{
    if(!p && enabled() && !state.inspect) {
      mood('panic')
      button.animate([{translate:'0 0'},{translate:'38px 6px'},{translate:'0 0'}],1300)
    }
  })
  on(media,'change',()=>{home();mood('')})
  mood('hello',2200)
  activity()
  return ()=>{
    controller.abort()
    home()
    clearTimeout(idle)
    clearTimeout(timeout)
    state.mood=''
    badge.textContent=''
    delete node.dataset.mood
  }
}
