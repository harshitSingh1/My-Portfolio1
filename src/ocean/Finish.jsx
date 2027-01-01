import {useEffect,useRef,useState} from 'react'
import {subscribeDepth} from './depth'
import './finish.css'

function soundscape(ctx){
  const output=ctx.createGain()
  output.gain.value=.24
  output.connect(ctx.destination)
  const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1
  const sea=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain()
  sea.buffer=buffer
  sea.loop=true
  sea.connect(filter).connect(volume).connect(output)
  volume.gain.value=.31
  const wave=ctx.createOscillator(),swell=ctx.createGain()
  wave.frequency.value=.14
  swell.gain.value=.16
  wave.connect(swell).connect(volume.gain)
  const motor=ctx.createOscillator(),hum=ctx.createGain()
  motor.frequency.value=67
  hum.gain.value=0
  motor.connect(hum).connect(output)
  for(const n of [wave,motor,sea]) n.start()
  const stop=subscribeDepth(({progress})=>{
    const d=Math.min(1,progress*6)
    filter.frequency.setTargetAtTime(1600-1320*d,ctx.currentTime,.25)
    hum.gain.setTargetAtTime(.048*d,ctx.currentTime,.3)
  })
  const controller=new AbortController()
  function tone(a,b,d,v=.14){
    if(ctx.state!=='running') return
    const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime
    osc.frequency.setValueAtTime(a,t)
    osc.frequency.exponentialRampToValueAtTime(b,t+d)
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(v,t+Math.min(.025,d*.2))
    amp.gain.exponentialRampToValueAtTime(.0001,t+d)
    osc.connect(amp).connect(output)
    osc.start();osc.stop(t+d)
  }
  const on=(name,fn)=>window.addEventListener(name,fn,{signal:controller.signal})
  on('subo-scan',()=>tone(930,760,1.2))
  on('dive-unlock',()=>tone(1350,1360,1.4,.09))
  on('ocean-whale',()=>tone(290,104,3,.16))
  on('ocean-experiment',e=>{if(e.detail==='whale')tone(290,104,3)})
  on('click',e=>{
    if(e.target.closest('.medals button')) tone(1080,1084,1)
    else if(e.target.closest('.subo,.subo-panel button')) tone(190,60,.09)
    else if(e.target.closest('main,.dive-pop')) tone(350+Math.random()*160,990,.17,.09)
  })
  const visibility=()=>{if(document.hidden) ctx.suspend();else ctx.resume().catch(()=>{})}
  document.addEventListener('visibilitychange',visibility,{signal:controller.signal})
  return ()=>{stop();controller.abort();ctx.close().catch(()=>{})}
}

export default function Finish(){
  const [mode,set]=useState(()=>{try{return localStorage.getItem('ocean-audio')==='on'?'resume':'off'}catch{return 'off'}})
  const engine=useRef(null)
  function toggle(){
    if(engine.current){
      engine.current.stop()
      engine.current=null
      set('off')
    }else{
      let ctx
      try{
        ctx=new AudioContext()
        engine.current={ctx,stop:soundscape(ctx)}
        set('on')
        ctx.resume().catch(()=>{
          if(engine.current?.ctx===ctx){engine.current.stop();engine.current=null;set('retry')}
        })
      }catch{ctx?.close();set('retry');return}
    }
    try{localStorage.setItem('ocean-audio',engine.current?'on':'off')}catch{/* Session only */}
  }
  useEffect(()=>{
    const reduced=matchMedia('(prefers-reduced-motion:reduce)')
    const controller=new AbortController()
    const options={signal:controller.signal,passive:true}
    let frame,active,iconTimer
    const icon=document.querySelector('link[rel=icon]')
    const original=icon?.href
    function reset(){
      active?.removeAttribute('data-lit')
      active=null
      cancelAnimationFrame(frame)
    }
    function move(e){
      if(e.pointerType!=='mouse'||reduced.matches) return
      const el=e.target.closest('.sunlight-links button,.city-links a,.contact-cards>a,.transmitter label,#ocean-nav,.ascent-button')
      if(active!==el) reset()
      if(!el || el.closest('[data-paused=true]')) return
      active=el
      cancelAnimationFrame(frame)
      frame=requestAnimationFrame(()=>{
        const r=el.getBoundingClientRect()
        const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
        el.style.setProperty('--cx',x*100+'%')
        el.style.setProperty('--cy',y*100+'%')
        el.style.setProperty('--mx',(x-.5)*9+'px')
        el.style.setProperty('--my',(y-.5)*8+'px')
        el.style.setProperty('--rx',(.5-y)*9+'deg')
        el.style.setProperty('--ry',(x-.5)*9+'deg')
        el.dataset.lit=''
      })
    }
    document.addEventListener('pointermove',move,options)
    document.addEventListener('pointerleave',reset,options)
    window.addEventListener('scroll',reset,options)
    document.addEventListener('visibilitychange',()=>{
      document.documentElement.classList.toggle('ocean-away',document.hidden)
      reset()
    },options)
    window.addEventListener('subo-scan',()=>{
      if(!icon || reduced.matches || document.querySelector('[data-paused=true]'))return
      icon.href="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#063452"/><circle cx="16" cy="16" r="11" fill="none" stroke="#72fff0"/><circle cx="16" cy="16" r="5" fill="#ffe499"/></svg>')
      clearTimeout(iconTimer)
      iconTimer=setTimeout(()=>{icon.href=original},1800)
    },options)
    return ()=>{reset();controller.abort();clearTimeout(iconTimer);if(icon)icon.href=original;engine.current?.stop()}
  },[])
  return <button type="button" aria-pressed={mode==='on'} className="audio-switch" onClick={toggle}>
    <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round">
      {[6,14,20,12,6].map((h,i)=><path key={i} d={'M'+(4+i*4)+' '+(12-h/2)+'v'+h}/>)}
    </svg>{{on:'Sound on',off:'Sound off',resume:'Resume sound',retry:'Retry sound'}[mode]}
  </button>
}