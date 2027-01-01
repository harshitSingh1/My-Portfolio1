import { mark, snapshot, watch, skins } from './ledger'
import { pilot } from './pilot'
import { X } from 'lucide-react'
import { echoes, scan } from './sonar'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { subscribeDepth, zones, suboTarget, advanceSubo } from './depth'
import poster from '../assets/subo.webp'

// Position against the actual hit area, including the tilt during descent.
function placePanel(node) {
  const panel = node.querySelector('.subo-panel')
  if (!panel) return
  const box = node.querySelector('.subo').getBoundingClientRect()
  const width = node.clientWidth
  const height = node.clientHeight
  const gap = 12
  const ceiling = width > 900 ? 88 : 68
  const w = panel.offsetWidth
  const leftRoom = box.left - gap * 2 >= w
  const rightRoom = width - box.right - gap * 2 >= w
  const below = height - box.bottom - gap * 2
  const above = box.top - ceiling - gap
  let x, y, limit
  if (leftRoom || rightRoom) {
    x = leftRoom ? box.left - gap - w : box.right + gap
    limit = height - ceiling - gap
    y = Math.max(ceiling, Math.min(box.top, height - gap - panel.scrollHeight - 2))
  } else {
    x = (width - w) / 2
    limit = Math.max(above, below)
    y = below >= above ? box.bottom + gap : box.top - gap - Math.min(above, panel.scrollHeight + 2)
  }
  panel.style.left = Math.round(x) + 'px'
  panel.style.top = Math.round(y) + 'px'
  panel.style.maxHeight = Math.max(0, Math.floor(limit)) + 'px'
}

export default function Companion({ paused }) {
  const station = useRef(null)
  const canvas = useRef(null)
  const trigger = useRef(null)
  const [combat,setCombat] = useState(true)
  const [open,setOpen] = useState(false)
  const [zone,setZone] = useState(0)
  const [log,setLog] = useState(()=>({found:snapshot().signals,pulse:0}))
  const locationId = zones[zone][0]
  const [requested,setRequested] = useState(false)
  const state = useRef({dive:0,progress:0,x:0,y:0,still:false,inspect:false})
  const model = useRef(null)
  const pending = useRef(null)
  const taps=useRef([])
  useEffect(()=>{
    const node=station.current
    function equip(){
      const skin=snapshot().skin
      if(node.dataset.skin===skin) return
      node.dataset.skin=skin
      state.current.paint=skins.find(s=>s[0]===skin)[3]
      model.current?.wake()
    }
    equip()
    return watch(equip)
  },[])
  function book(page) {
    setOpen(false)
    window.dispatchEvent(new CustomEvent('dive-book',{detail:page}))
  }
  function antenna(){
    const now=performance.now()
    taps.current=[...taps.current.filter(t=>now-t<3100),now]
    if(taps.current.length<4) return
    taps.current=[]
    mark('secrets','dj')
    window.dispatchEvent(new CustomEvent('ocean-experiment',{detail:'subo dance'}))
    window.dispatchEvent(new CustomEvent('ocean-experiment',{detail:'party'}))
  }


  useEffect(() => {
    station.current.dispatchEvent(new CustomEvent('subo-zone',{detail:locationId}))
  },[locationId])

  useLayoutEffect(() => {
    if (!open) return
    const node = station.current
    const update = () => placePanel(node)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    observer.observe(node.querySelector('.subo-panel'))
    return () => observer.disconnect()
  }, [open, zone, log])

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      state.current.still = paused || media.matches
      if (!state.current.still) pending.current?.()
      model.current?.wake()
    }
    sync()
    media.addEventListener('change',sync)
    return () => media.removeEventListener('change',sync)
  },[paused])

  useEffect(() => pilot(station.current,trigger.current,state.current,()=>model.current?.wake()),[paused])

  useEffect(() => {
    const node = station.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let recoil
    function aim(target) {
      const motion = state.current
      motion.aim = null
      const image = trigger.current.querySelector('img')
      if (motion.still || !target || !node.classList.contains('docked')) {
        image.style.transform = ''
        return
      }
      const rect = trigger.current.getBoundingClientRect()
      const dx = target.x-rect.left-rect.width/2
      const dy = target.y-rect.top-rect.height/2
      const distance = Math.hypot(dx,dy)
      if (distance < 5) return
      node.style.setProperty('--bearing',Math.atan2(dy,dx)+'rad')
      motion.aim = {x:dx/distance,y:dy/distance}
      // Keep the fallback upright when the cursor crosses the bow.
      const flip = dx > 0 ? -1 : 1
      image.style.transform = 'rotate('+Math.atan2(-dy*flip,-dx*flip)+'rad) scaleX('+flip+')'
    }
    const point = event => {
      if (state.current.still) return
      if (event.pointerType !== 'mouse' && !trigger.current?.contains(event.target)) return
      state.current.pointer = {x:event.clientX,y:event.clientY}
      state.current.x = event.clientX / innerWidth * 2 - 1
      state.current.y = event.clientY / innerHeight * 2 - 1
      if (!recoil) aim(state.current.pointer)
      model.current?.wake()
    }
    const fire = event => {
      if (state.current.still) return
      clearTimeout(recoil)
      aim(event.detail)
      const box=trigger.current.getBoundingClientRect()
      const direction=Math.atan2(event.detail.y-box.top-box.height/2,event.detail.x-box.left-box.width/2)
      const bearing=state.current.aim || {x:Math.cos(direction),y:Math.sin(direction)}
      if (bearing) {
        trigger.current.animate([{translate:'0 0'},
          {translate:(-bearing.x*7)+'px '+(-bearing.y*7)+'px',offset:.24},
          {translate:'0 0'}],205)
      }
      model.current?.wake()
      recoil = setTimeout(() => {
        recoil = null
        aim(state.current.pointer)
        model.current?.wake()
      }, 205)
    }
    node.addEventListener('subo-fire',fire)
    const dismiss = event => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        trigger.current.focus()
      } else if (event.type === 'pointerdown' && !node.contains(event.target)) setOpen(false)
    }
    const motion = state.current
    let frame, last, target = motion.dive
    function paint(t) {
      motion.dive = t
      motion.travelling = t !== target
      const arc = motion.still ? 0 : Math.sin(Math.PI * t)
      node.style.setProperty('--travel', t)
      node.style.setProperty('--bank', (arc * Math.cos(Math.PI * t) * 24) + 'deg')
      node.style.setProperty('--swell', arc)
      node.classList.toggle('docked', t === 1)
      if (open) placePanel(node)
      if (!recoil) aim(motion.pointer)
      model.current?.wake()
    }
    function tick(now) {
      frame = null
      paint(advanceSubo(motion.dive, target, Math.max(0, now - last) / 1000))
      last = now
      if (motion.dive !== target) frame = requestAnimationFrame(tick)
    }
    function follow() {
      if (!motion.initialized || motion.still) {
        motion.initialized = true
        cancelAnimationFrame(frame)
        frame = null
        paint(target)
      } else if (frame == null && motion.dive !== target) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    reduced.addEventListener('change', follow)
    const unsubscribe = subscribeDepth(({progress, id}) => {
      motion.progress = progress
      target = suboTarget(progress)
      setZone(zones.findIndex(([key]) => key === id))
      follow()
    })
    window.addEventListener('pointermove',point)
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('keydown',dismiss)
    return () => {
      clearTimeout(recoil)
      node.removeEventListener('subo-fire',fire)
      cancelAnimationFrame(frame)
      reduced.removeEventListener('change', follow)
      unsubscribe()
      window.removeEventListener('pointermove',point)
      document.removeEventListener('pointerdown',dismiss)
      document.removeEventListener('keydown',dismiss)
    }
  },[open,paused])

  useEffect(() => {
    const view = canvas.current
    let cancelled = false
    const fallback = () => {delete view.dataset.live}
    const start = async () => {
      if (cancelled || model.current || navigator.connection?.saveData) return
      if (state.current.still) {
        pending.current = start
        return
      }
      pending.current = null
      try {
        const gl = view.getContext('webgl2',{antialias:true,alpha:true})
        if (!gl) return
        const {mountSub} = await import('./subo')
        if (cancelled) return
        model.current = mountSub(view,gl,state.current)
        view.dataset.live = 'yes'
      } catch { fallback() }
    }
    if (!requested && matchMedia('(max-width: 900px)').matches) return
    // Give the first screen network priority. Interaction can start 3D immediately.
    const timer = setTimeout(start, requested ? 0 : 3000)
    view.addEventListener('webglcontextlost',fallback)
    return () => {
      cancelled = true
      pending.current = null
      clearTimeout(timer)
      view.removeEventListener('webglcontextlost',fallback)
      model.current?.dispose()
      model.current = null
      fallback()
    }
  },[requested])

  useEffect(() => {
    state.current.inspect = open
    model.current?.wake()
  },[open])

  const [next,label] = zone === zones.length-1 ? ['home','Return to surface'] :
    [zones[zone+1][0], 'Dive to ' + zones[zone+1][0]]
  return <div ref={station} data-combat={combat && !paused} className="subo-station"
    onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
    <div className="subo-position">
      {open && !paused && log.pulse > 0 && <i aria-hidden="true" className="sonar-ring" key={log.pulse}/>}
      <button className="subo" ref={trigger} aria-label="SUBO dive guide" aria-expanded={open} aria-controls={open ? 'subo-guide' : undefined}
        onClick={() => {
          if (!model.current) setRequested(true)
          setOpen(!open)
        }}>
        <i className="subo-mood" aria-hidden="true" />
        <i className="subo-sight" aria-hidden="true" />
        <img draggable={false} src={poster} alt="" />
        <canvas aria-hidden="true" ref={canvas} />
        <span>Meet SUBO</span>
      </button>
      <button type="button" aria-label="SUBO antenna" className="subo-antenna" onClick={antenna}>◉</button>
    </div>
    {open && <div className="subo-panel" id="subo-guide">
      <button type="button" className="subo-close" aria-label="Close SUBO guide"
        onClick={() => {
          setOpen(false)
          trigger.current.focus({preventScroll:true})
        }}><X size={18} aria-hidden="true"/></button>
      <strong>SUBO · {zones[zone][1]} zone</strong>
      <p>{['Ready for a dive? Meet Harshit just below the surface.',
        'Explore the tools Harshit builds with at the reef.',
        'Follow the lights to Harshit’s experience.',
        'The next stop is the project gallery.',
        'Follow the glow to Harshit’s achievements.',
        'Have a project in mind? Send Harshit a message.',
        'We’ve reached the seabed. Thanks for diving with me.'][zone]}</p>
      <button className="log-open" onClick={()=>book('log')}>Diver’s logbook & skins ↗</button>
      {log.found.length===7 && <button className="log-open" onClick={()=>book('city')}>Enter Atlantis ✦</button>}
      <div className="subo-controls">
        <button type="button" disabled={paused} aria-pressed={combat}
          onClick={()=>setCombat(value=>!value)}>Bubble combat · {combat ? 'On' : 'Off'}</button>
        <p>Move or tap in open water to feed the fish. Turn combat off for a peaceful dive. Drag SUBO once docked.</p>
      </div>
      <button className="ping" onClick={() => {
        window.dispatchEvent(new Event('subo-scan'))
        mark('signals',locationId)
        if(snapshot().signals.length===7 && log.found.length<7) setOpen(false)
        setLog(prev => scan(prev,locationId))
      }}>◎ Scan zone · {log.found.length}/{zones.length}</button>
      <div role="status" className="echo">
        {log.id === locationId && <p key={log.pulse}>{echoes[locationId]}</p>}
        {log.found.length === zones.length && <strong>✦ Master diver · All signals recovered</strong>}
      </div>
      <a href={'#'+next} onClick={() => setOpen(false)}>{label} {next==='home'?'↑':'↓'}</a>
    </div>}
  </div>
}
