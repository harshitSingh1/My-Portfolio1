import { useState } from 'react'
import SceneArt from '../ocean/SceneArt'
import small from '../assets/reef840.webp'
import large from '../assets/reef1672.webp'
import { colonies, examplesFor } from '../data/reef'

export default function Skills({ id }) {
  const [index, setIndex] = useState(0)
  const [skill, setSkill] = useState(colonies[0].skills[0])
  const [visited, setVisited] = useState([0])
  const colony = colonies[index]
  const matches = examplesFor(skill)
  function select(i) {
    setIndex(i)
    setSkill(colonies[i].skills[0])
    setVisited(prev => prev.includes(i) ? prev : [...prev,i])
  }

  return <section tabIndex={-1} id={id} className="reef" aria-labelledby="reef-title" style={{'--tint':colony.color}}>
    <header>
      <p className="log-label">02 &nbsp; / &nbsp; Coral kingdom · 150 m</p>
      <h2 id="reef-title">The skills <em>reef.</em></h2>
      <p>Choose a coral, then a skill to see where I used it.</p>
    </header>
    <div className="reef-map" role="group" aria-label="Skill families">
      <SceneArt zone={id} small={small} large={large} />
      {colonies.map(({name,color},i) =>
        <button key={name} style={{'--coral':color}} aria-pressed={i===index} onClick={() => select(i)}>
          <span className="locator" aria-hidden="true"/>
          <span>{name}</span>
        </button>)}
    </div>
    <div className="reef-record">
      <div>
        <div className="log-label">{colony.name} · {visited.length} / {colonies.length} explored</div>
        <div className="specimens" role="group" aria-label={colony.name+' skills'}>
          {colony.skills.map(name => <button key={name} aria-pressed={skill===name}
            onClick={() => setSkill(name)}>{name}</button>)}
        </div>
        {colony.other && <p>Also familiar with {colony.other}.</p>}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="log-label">{skill} · {matches.length} {matches.length === 1 ? 'project' : 'projects'}</div>
        <div className="reef-projects">
          {matches.map(p => <a key={p.title} href={p.links[0].url} target="_blank" rel="noreferrer"
            title={p.summary} aria-label={p.title+' source on GitHub'}>{p.title} ↗</a>)}
        </div>
        <p>{matches.length === 1 ? matches[0].summary : 'Choose a project to view its source.'} <a href="#projects">All projects ↓</a></p>
      </div>
    </div>
  </section>
}
