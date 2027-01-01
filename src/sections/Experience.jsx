import { useEffect, useRef } from 'react'
import { subscribeDepth } from '../ocean/depth'
import { track } from '../ocean/route'
import SceneArt from '../ocean/SceneArt'
import small from '../assets/jelly840.webp'
import large from '../assets/jelly1672.webp'
import '../ocean/expedition.css'

const milestones = [
  ['Jul 2024', 'Cisco', 'Computer networking intern · Virtual', 'I configured VLANs, access control lists and NAT in Cisco Packet Tracer, then tested connectivity and traced network faults.'],
  ['Jan to Jun 2025', 'Chinmaye Automotives (TVS)', 'DBMS operator internship', 'I managed relational database operations, organized business records and supported daily data requests across dealership systems.'],
  ['Apr 2025', 'ServiceNow', 'Certifications', 'I earned the Certified System Administrator and Certified Application Developer credentials.'],
  ['Jan 2026', 'StartupMed', 'Hackathon', 'First30.ai won the Mahanc Venture Launch Award and Best Project with ElevenLabs for voice-guided emergency assistance.'],
  ['Apr to Jul 2026', 'Forage', 'Job simulations', 'I completed the Deloitte Cyber simulation in April and Working as a Software Engineer at a Start Up in July.'],
  ['Sep 2026', 'TCS iON NQT-IT', 'Programming and reasoning', 'I scored 600/600 in C++ programming and 600/600 in reasoning ability, with an overall cognitive score of 89.95%.'],
]

function Station({index}) {
  if(index===5) return <code className="cpp-signal" aria-hidden="true">{'int main() { return 0; }'}</code>
  return <svg aria-hidden="true" className="station-signal" viewBox="0 0 84 36" stroke="currentColor" fill="none" strokeWidth="1.5">
    {index===0?<><path d="M8 18 30 6 54 30 76 18 54 6 30 30Z M30 6V30 M54 6V30"/>
      {[[8,18],[30,6],[30,30],[54,6],[54,30],[76,18]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4" fill="currentColor"/>)}</>:
      index===1?<><path d="M15 17H69"/>{[4,32,60].map(x=><g key={x} transform={'translate('+x+' 4)'}>
        <path d="M0 5V22a10 4 0 0 0 20 0V5" fill="#102435"/>
        <ellipse cx="10" cy="5" rx="10" ry="4"/><path d="M0 13a10 4 0 0 0 20 0"/></g>)}</>:
      <path d={['','','M29 5H55V27H29Z M34 12H50 M34 17H47 M39 27L36 34 43 31 49 34 46 27','M41 3L46 13 59 14 50 23 52 34 41 28 30 34 32 23 23 14 36 13Z','M42 3L57 9V17Q56 28 42 33Q28 28 27 17V9Z M35 17L40 22 50 12'][index]}/>}
  </svg>
}

export default function Experience({ id }) {
  const route=useRef(null)
  useEffect(()=>{
    const list=route.current
    const root=list.closest('.twilight')
    const sub=document.querySelector('.subo-station')
    const points=Array.from(list.children)
    const update=()=>{
      const box=list.getBoundingClientRect()
      const end=points.at(-1).offsetTop+16
      const {progress,distance,y,blend}=track(box.top+16,end-16,innerHeight)
      list.style.setProperty('--wire',(end-16)+'px')
      list.style.setProperty('--charge',progress)
      root.style.setProperty('--pulse',Math.sin(Math.PI*progress))
      points.forEach(point=>point.classList.toggle('online',box.top+16<=innerHeight*.63 && point.offsetTop<=distance+.5))
      if(!sub) return
      sub.style.setProperty('--route-mix',blend)
      sub.style.setProperty('--route-x',box.left+'px')
      sub.style.setProperty('--route-y',y+'px')
    }
    const stop=subscribeDepth(update)
    const observer=new ResizeObserver(update)
    observer.observe(list)
    return ()=>{
      observer.disconnect()
      stop()
      for(const key of ['--route-mix','--route-x','--route-y']) sub?.style.removeProperty(key)
    }
  },[])
  return <section tabIndex={-1} id={id} className="twilight cable-route" aria-labelledby="experience-title">
    <header>
      <SceneArt small={small} large={large} />
      <p className="log-label">03 / Twilight zone · 500 m</p>
      <h2 id="experience-title">My <em>experience.</em></h2>
      <a href="#projects">Dive into projects ↓</a>
    </header>
    <div className="dive-path">
      <ol ref={route}>
        {milestones.map(([date, title, role, copy],i) =>
          <li key={title}>
            <div className="checkpoint"><p className="log-label">{date}</p><Station index={i}/></div>
            <h3>{title}</h3>
            <strong>{role}</strong>
            <p>{copy}</p>
          </li>)}
      </ol>
      <a href="#achievements">Explore achievements ↓</a>
    </div>
  </section>
}
