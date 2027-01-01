import { useEffect, useRef } from 'react'
import { ArrowDown, TerminalSquare } from 'lucide-react'
import SceneArt from '../ocean/SceneArt'
import small from '../assets/turtle840.webp'
import large from '../assets/turtle1672.webp'
import '../ocean/laboratory.css'

const highlights=[['Projects','20+'],['Hackathon wins','9'],['CGPA','9.34'],['DSA problems','1,000+'],['Views','1M+']]

export default function About({ id, openTerminal }) {
  const row=useRef(null)
  useEffect(()=>{
    function float(e){row.current?.classList.toggle("adrift",e.detail==="gravity 0")}
    window.addEventListener("ocean-experiment",float)
    return ()=>window.removeEventListener("ocean-experiment",float)
  },[])
  return <section tabIndex={-1} id={id} className="sunlight laboratory" aria-labelledby="about-title">
    <SceneArt small={small} large={large} />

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
    <dl ref={row} className="career-numbers" aria-label="Career highlights">
      {highlights.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  </section>
}
