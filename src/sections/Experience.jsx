import SceneArt from '../ocean/SceneArt'
import small from '../assets/jelly840.webp'
import large from '../assets/jelly1672.webp'
import '../ocean/expedition.css'

const milestones = [
  ['Jul 2024', 'Cisco', 'Computer networking intern · Virtual', 'I configured VLANs, access control lists and NAT in Cisco Packet Tracer, then tested connectivity and traced network faults.'],
  ['Jan – Jun 2025', 'Chinmaye Automotives (TVS)', 'DBMS operator internship', 'I managed relational database operations, organized business records and supported daily data requests across dealership systems.'],
  ['Apr 2025', 'ServiceNow', 'Certifications', 'I earned the Certified System Administrator and Certified Application Developer credentials.'],
  ['Jan 2026', 'StartupMed', 'Hackathon', 'First30.ai won the Mahanc Venture Launch Award and Best Project with ElevenLabs for voice-guided emergency assistance.'],
  ['Apr – Jul 2026', 'Forage', 'Job simulations', 'I completed the Deloitte Cyber simulation in April and Working as a Software Engineer at a Start Up in July.'],
  ['Sep 2026', 'TCS iON NQT-IT', 'Programming and reasoning', 'I scored 600/600 in C++ programming and 600/600 in reasoning ability, with an overall cognitive score of 89.95%.'],
]

export default function Experience({ id }) {
  return <section tabIndex={-1} id={id} className="twilight" aria-labelledby="experience-title">
    <header>
      <SceneArt zone={id} small={small} large={large} />
      <p className="log-label">03 / Twilight zone · 500 m</p>
      <h2 id="experience-title">My <em>experience.</em></h2>
      <a href="#projects">Dive into projects ↓</a>
    </header>
    <div className="dive-path">
      <ol>
        {milestones.map(([date, title, role, copy]) =>
          <li key={title}>
            <p className="log-label">{date}</p>
            <h3>{title}</h3>
            <strong>{role}</strong>
            <p>{copy}</p>
          </li>)}
      </ol>
      <a href="#achievements">Explore achievements ↓</a>
    </div>
  </section>
}
