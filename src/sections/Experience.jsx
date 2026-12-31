import SceneArt from '../ocean/SceneArt'
import small from '../assets/jelly840.webp'
import large from '../assets/jelly1672.webp'
import '../ocean/expedition.css'

const milestones = [
  ['May – Jul 2024', 'Cisco', 'Virtual internship', 'I built a LAN in Packet Tracer and configured access controls to decide which devices could reach web services.'],
  ['Jan – Jun 2025', 'Chinmaye Automotives', 'DBMS operator internship', 'I worked with the dealership’s database during my final semester at Bennett University.'],
  ['Apr 2025', 'ServiceNow', 'Certifications', 'I earned the Certified System Administrator and Certified Application Developer credentials.'],
  ['Jan 2026', 'StartupMed', 'Hackathon', 'First30.ai won the Mahanc Venture Launch Award and Best Project with ElevenLabs for voice-guided emergency assistance.'],
  ['Apr – Jul 2026', 'Forage', 'Job simulations', 'I completed the Deloitte Cyber simulation in April and Working as a Software Engineer at a Start Up in July.'],
]

export default function Experience({ id }) {
  return <section id={id} className="twilight" aria-labelledby="experience-title">
    <header>
      <SceneArt small={small} large={large} />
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
      <details>
        <summary>More achievements</summary>
        <p>Five stars in C++ on HackerRank and over 1,000 problems solved on LeetCode and CodeChef.</p>
        <p>Other hackathon wins include Learn2Build 2024, American Allegiance of Education, InsightMed Hacks, Concordia CS Hackathon and Aethra Global Hackathon.</p>
      </details>
    </div>
  </section>
}
