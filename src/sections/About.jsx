import { useEffect, useRef, useState } from 'react'
import { ArrowDown, TerminalSquare, Trophy } from 'lucide-react'
import { subscribeDepth } from '../ocean/depth'
import SceneArt from '../ocean/SceneArt'
import small from '../assets/turtle840.webp'
import large from '../assets/turtle1672.webp'
import '../ocean/laboratory.css'

const highlights=[
  ['Projects','20+','city',20],
  ['Hackathon wins','9','cups',9],
  ['CGPA','9.34','gauge',1],
  ['DSA problems','1,000+','code',8],
  ['Views','1M+','shoal',45],
]
const pattern=['010010001','110011011','010010101','010010001','111010001'].join('')
function Instruments() {
  const panel=useRef(null)
  useEffect(()=>{
    if(!window.IntersectionObserver) return
    const target=panel.current
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting) {
        target.classList.add('calibrated')
        observer.disconnect()
      }
    },{threshold:.18})
    observer.observe(target)
    return ()=>observer.disconnect()
  },[])
  return <dl ref={panel} className="dive-stats lab-readings" aria-label="Career highlights">
    {highlights.map(([label,value,type,n])=><div key={type}>
      <dt>{label}</dt><dd>{value}</dd>
      <figure aria-hidden="true" className={'instrument '+type}>
        {Array.from({length:n},(_,i)=><i key={i} hidden={type==='shoal' && pattern[i]==='0'} style={{'--i':i,'--level':(28+(i*37)%72)+'%'}}>
          {type==='cups'?<Trophy size={12}/>:type==='code'?String(i%2):null}
        </i>)}
      </figure>
    </div>)}
  </dl>
}

function Porthole() {
  const glass=useRef(null)
  const [clear,setClear]=useState(false)
  useEffect(()=>{
    const port=glass.current
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const lab=port.closest('.laboratory')
    let timer
    const experiment=e=>{
      clearTimeout(timer)
      lab.classList.toggle('weightless',e.detail==='gravity 0')
      if(e.detail==='gravity 0') timer=setTimeout(()=>lab.classList.remove('weightless'),12000)
    }
    window.addEventListener('ocean-experiment',experiment)
    const stop=subscribeDepth(({dive})=>{
      const still=reduced.matches || port.closest('[data-paused=true]')
      port.style.setProperty('--reveal',still?1:Math.min(1,Math.max(0,(dive-.3)/.6)))
    })
    return ()=>{
      stop()
      clearTimeout(timer)
      window.removeEventListener('ocean-experiment',experiment)
    }
  },[])
  function wipe(e) {
    const node=e.currentTarget
    if(node.closest('[data-paused=true]') || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect=node.getBoundingClientRect()
    node.style.setProperty('--gx',100*(e.clientX-rect.left)/rect.width+'%')
    node.style.setProperty('--gy',100*(e.clientY-rect.top)/rect.height+'%')
  }
  return <figure className="lab-window">
    <button ref={glass} className="porthole" type="button" aria-pressed={clear}
      aria-label="Clear the glass over Harshit Singh’s profile" onPointerMove={wipe}
      onClick={()=>setClear(v=>!v)}>
      <span className="lab-initials" aria-hidden="true">HS</span>
      <img src="https://github.com/harshitSingh1.png?size=460" alt="Harshit Singh"
        loading="lazy" decoding="async" referrerPolicy="no-referrer" width="460" height="460"
        onError={e=>{e.currentTarget.hidden=true}}/>
      <span className="port-mist" aria-hidden="true"/>
      <span className="port-shine" aria-hidden="true"/>
      <span className="port-fry" aria-hidden="true"><i/><i/><i/></span>
    </button>
    <figcaption>{clear?'Glass clear · Tap to mist':'Move to wipe · Tap to clear'}</figcaption>
  </figure>
}

export default function About({ id, openTerminal }) {
  return <section tabIndex={-1} id={id} className="sunlight laboratory" aria-labelledby="about-title">
    <SceneArt small={small} large={large} />
    <Porthole />
    <div className="sunlight-copy">
      <p className="log-label">01 &nbsp; / &nbsp; Sunlight lab · 30 m</p>
      <h2 id="about-title">Hi, I’m <em>Harshit.</em></h2>
      <p>I build full-stack software with React, TypeScript and Node.js. I studied cybersecurity at Bennett University, and I care about what happens when an API fails or a connection drops.</p>
      <p>Both my parents are teachers. With ShikshaSathi, I explored how a teacher could turn a spoken idea into a lesson. With CodeMentor, I wanted to give a stuck programmer a hint without giving away the answer.</p>
      <details>
        <summary>Bennett University · B.Tech CSE <b>9.34 CGPA</b></summary>
        <p>Computer Science &amp; Engineering (Cybersecurity), Greater Noida · 2021 to 2025</p>
        <p>Vidyagyan Leadership Academy, Bulandshahar · CBSE<br/>Class XII · 96.4% (2021) &nbsp; / &nbsp; Class X · 94.8% (2019)</p>
      </details>
      <div className="sunlight-links">
        <button onClick={openTerminal}><TerminalSquare size={18}/> Open terminal</button>
        <a href="./Harshit-Singh-Resume.pdf" download>Résumé ↓</a>
        <a href="#skills">Explore my skills <ArrowDown size={16}/></a>
      </div>
    </div>
    <Instruments />
  </section>
}
