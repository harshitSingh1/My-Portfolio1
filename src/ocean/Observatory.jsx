import { createPortal } from 'react-dom'
import { useEffect, useRef } from 'react'
import { subscribeDepth } from './depth'
import { launch } from './ascent'
import { ArrowUp } from 'lucide-react'
import subo from '../assets/subo.webp'
import manta from '../assets/manta.svg?inline'
import jelly from '../assets/jelly.svg?inline'

export function Viewport(){
  const port=useRef(null)
  useEffect(()=>{
    const station=port.current.closest('.station')
    const sub=document.querySelector('.subo-station')
    const panel=station.querySelector('.transmitter')
    if(!sub || !panel) return
    const stop=subscribeDepth(()=>{
      const box=panel.getBoundingClientRect()
      const visible=box.top<innerHeight*.7 && box.bottom>120
      sub.toggleAttribute('data-harbour',visible)
      if(visible) {
        sub.style.setProperty('--berth-y',Math.max(122,Math.min(innerHeight-66,box.top+72))+'px')
        sub.style.setProperty('--berth-x',Math.min(innerWidth-48,box.right+43)+'px')
      }
    })
    return ()=>{
      stop()
      sub.removeAttribute('data-harbour')
      sub.style.removeProperty('--berth-x')
      sub.style.removeProperty('--berth-y')
    }
  },[])
  return <div ref={port} className="deep-window" aria-hidden="true">
    <img alt="" src={manta} loading="lazy"/><img alt="" src={jelly} loading="lazy"/>
    <i/><i/><i/>
  </div>
}

export function Angler(){
  return <svg className="field-angler" viewBox="0 0 68 56" aria-hidden="true">
    <path d="M19 32Q36 5 60 32Q43 60 19 39L4 47 7 34 4 22Z" fill="#174c71" stroke="#76edec" strokeWidth="2"/>
    <path d="M34 22Q34 -1 55 11" fill="none" stroke="#60dfed" strokeWidth="2"/>
    <circle cx="55" cy="11" r="5" fill="#f6ffa0"/>
    <circle cx="46" cy="30" r="4" fill="#c0fffd"/><circle cx="47" cy="30" r="2"/>
    <path d="M43 39Q49 42 55 37" stroke="#aaffff" fill="none"/>
  </svg>
}

export function Bottle(){
  return <div className="launch-bay" aria-hidden="true">
    <div className="glass-mail">
      <i className="paper"/><i className="cork"/>
      {Array.from({length:7},(_,i)=><b key={i} style={{'--n':i}}/>)}
    </div>
    <img src={subo} alt=""/><span>Message sent!</span>
  </div>
}

export function Ascent(){
  const cancel=useRef(null)
  useEffect(()=>()=>cancel.current?.(),[])
  return <footer>
    <a href="#home" className="ascent-button" onClick={e=>{
      if(e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      e.preventDefault()
      cancel.current?.()
      cancel.current=launch(e.currentTarget)
    }}>Emergency Ascent <ArrowUp size={17}/></a>
    {createPortal(<div className="ascent-water" aria-hidden="true">
      {Array.from({length:36},(_,i)=><i key={i} style={{left:(i*37%100)+'%',width:(6+i%6*4)+'px',animationDelay:-(i%13)*.083+'s'}}/>)}
    </div>,document.body)}
  </footer>
}
