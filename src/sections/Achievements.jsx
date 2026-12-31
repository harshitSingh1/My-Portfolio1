import { useState } from 'react'
import SceneArt from '../ocean/SceneArt'
import { certificates } from '../data/commands'
import small from '../assets/glow840.webp'
import large from '../assets/glow1672.webp'
import '../ocean/abyss.css'

const groups = [
  {
    label: 'Hackathons', tint: '#8ffaf7', title: '9 hackathon wins',
    items: [
      'StartupMed 2026 · First30.ai earned the Mahanc Venture Launch Award and Best Project Built with ElevenLabs (Scale Tier).',
      'CodeMentor won Next Byte Hacks 2026. BreakBuddy won Learn2Build 2024.',
    ],
  },
  {
    label: 'Coding', tint: '#d8b4ff', title: '1,000+ problems solved',
    items: ['LeetCode and CodeChef · 1,600+ rating · Five stars in C++ on HackerRank', 'Open source · I redesigned responsive Next.js components for DevTrack and validated the changes with 5,291 passing Vitest tests, ESLint and TypeScript.'],
  },
  {
    label: 'Credentials', tint: '#ffca91', title: 'Certifications and job simulations',
    items: certificates,
  },
]

export default function Achievements({ id }) {
  const [index, select] = useState(0)
  const group = groups[index]
  return <section tabIndex={-1} id={id} className="glow" aria-labelledby="glow-title" style={{'--tint': group.tint}}>
    <p className="log-label">05 / Bioluminescence · 2,500 m</p>
    <h2 id="glow-title">My <em>achievements.</em></h2>
    <div className="specimens-deep" role="group" aria-label="Achievement categories">
      <SceneArt small={small} large={large} />
      {groups.map(({label,tint},i) =>
        <button key={label} style={{'--tint':tint}} aria-pressed={index===i}
          aria-controls="glow-record" onClick={() => select(i)}><span>{label}</span></button>)}
    </div>
    <div id="glow-record" aria-live="polite" aria-atomic="true">
      <h3>{group.title}</h3>
      <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
    </div>
  </section>
}
