import { useState } from 'react'
import SceneArt from '../ocean/SceneArt'
import { certificates } from '../data/commands'
import small from '../assets/glow840.webp'
import large from '../assets/glow1672.webp'
import '../ocean/abyss.css'

const groups = [
  {
    label: 'Hackathons', tint: '#8ffaf7', title: 'Two awards for First30.ai',
    items: [
      'StartupMed · Mahanc Venture Launch Award and Best Project with ElevenLabs',
      'Other wins include Learn2Build 2024, InsightMed Hacks, American Allegiance of Education, Concordia CS Hackathon and Aethra Global Hackathon.',
    ],
  },
  {
    label: 'Coding', tint: '#d8b4ff', title: '1,000+ problems solved',
    items: ['Data structures and algorithms on LeetCode and CodeChef', 'Five stars in C++ on HackerRank'],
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
