import { ArrowDown, TerminalSquare } from 'lucide-react'
import SceneArt from '../ocean/SceneArt'
import small from '../assets/turtle840.webp'
import large from '../assets/turtle1672.webp'

export default function About({ id, openTerminal }) {
  return <section tabIndex={-1} id={id} className="sunlight" aria-labelledby="about-title">
    <SceneArt small={small} large={large} />
    <div className="sunlight-copy">
      <p className="log-label">01 &nbsp; / &nbsp; Sunlight zone · 30 m</p>
      <h2 id="about-title">Hi, I’m <em>Harshit.</em></h2>
      <p>I’m a full-stack developer with a background in cybersecurity. I like building tools that help people learn.</p>
      <p>Both my parents are teachers. With ShikshaSathi, I explored how a teacher could turn a spoken idea into a lesson. With CodeMentor, I wanted to give a stuck programmer a hint without giving away the answer.</p>
      <details>
        <summary>Bennett University · B.Tech CSE <b>9.34 CGPA</b></summary>
        <p>Computer Science &amp; Engineering, Greater Noida · 2021–2025</p>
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
