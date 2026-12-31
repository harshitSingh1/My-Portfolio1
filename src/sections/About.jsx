import { ArrowDown, TerminalSquare } from 'lucide-react'
import SceneArt from '../ocean/SceneArt'
import small from '../assets/turtle840.webp'
import large from '../assets/turtle1672.webp'

export default function About({ id, openTerminal }) {
  return <section tabIndex={-1} id={id} className="sunlight" aria-labelledby="about-title">
    <SceneArt zone={id} small={small} large={large} />
    <dl className="dive-stats" aria-label="Career highlights">
      <div><dt>Projects</dt><dd>20+</dd></div>
      <div><dt>Hackathon wins</dt><dd>9</dd></div>
      <div><dt>DSA problems</dt><dd>1,000+</dd></div>
    </dl>
    <div className="sunlight-copy">
      <p className="log-label">01 &nbsp; / &nbsp; Sunlight zone · 30 m</p>
      <h2 id="about-title">Hi, I’m <em>Harshit.</em></h2>
      <p>I build full-stack software with React, TypeScript and Node.js. I studied cybersecurity at Bennett University, and I care about what happens when an API fails or a connection drops.</p>
      <p>Both my parents are teachers. With ShikshaSathi, I explored how a teacher could turn a spoken idea into a lesson. With CodeMentor, I wanted to give a stuck programmer a hint without giving away the answer.</p>
      <details>
        <summary>Bennett University · B.Tech CSE <b>9.34 CGPA</b></summary>
        <p>Computer Science &amp; Engineering (Cybersecurity), Greater Noida · 2021–2025</p>
        <p>Vidyagyan Leadership Academy, Bulandshahar · CBSE<br/>Class XII · 96.4% (2021) &nbsp; / &nbsp; Class X · 94.8% (2019)</p>
      </details>
      <div className="sunlight-links">
        <button onClick={openTerminal}><TerminalSquare size={18}/> Open terminal</button>
        <a href="./Harshit-Singh-Resume.pdf" download>Résumé ↓</a>
        <a href="#skills">Explore my skills <ArrowDown size={16}/></a>
      </div>
    </div>
  </section>
}
