export function discover(previous,index,count) {
  const mask=previous.mask | (1<<index)
  return {mask,index,pulse:previous.pulse+1,whale:mask===(1<<count)-1}
}

export function ascentProgress(elapsed) {
  const t=Math.max(0,Math.min(1,elapsed/2450))
  return t*t*t*(10-15*t+6*t*t)
}

export function launch(root) {
  const home=document.getElementById('home')
  const start=window.scrollY
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const still=()=>media.matches || root.closest('[data-paused=true]')
  const controller=new AbortController()
  const opts={signal:controller.signal,passive:true}
  const surface=document.documentElement
  let frame
  function stop(){
    cancelAnimationFrame(frame)
    controller.abort()
    surface.classList.remove('emergency-rise')
    surface.style.removeProperty('--ascent')
  }
  function finish(){
    stop()
    window.scrollTo({top:0,behavior:'instant'})
    history.replaceState(history.state,'','#home')
    home?.focus({preventScroll:true})
  }
  if(still() || start<1) {finish();return stop}
  const began=performance.now()
  function tick(now) {
    if(still()) return stop()
    const p=ascentProgress(now-began)
    if(p>=1) return finish()
    surface.style.setProperty('--ascent',p)
    window.scrollTo({top:start*(1-p),behavior:'instant'})
    frame=requestAnimationFrame(tick)
  }
  for(const type of ['wheel','touchstart','pointerdown','keydown','pagehide','blur'])
    window.addEventListener(type,stop,opts)
  surface.classList.add('emergency-rise')
  frame=requestAnimationFrame(tick)
  return stop
}
