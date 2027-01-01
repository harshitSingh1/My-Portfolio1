import Coral from '../ocean/Coral'
import { subscribeDepth } from '../ocean/depth'
import '../ocean/journey.css'
import { useState, useEffect, useRef } from 'react'
import SceneArt from '../ocean/SceneArt'
import small from '../assets/reef840.webp'
import large from '../assets/reef1672.webp'
import { colonies, examplesFor, relatedTo, additional } from '../data/reef'

export default function Skills({ id }) {
  const [index, setIndex] = useState(0)
  const [skill, setSkill] = useState(colonies[0].skills[0])
  const [visited, setVisited] = useState([0])
  const colony = colonies[index]
  const matches = examplesFor(skill)
  const other=colony.other?.replace("Python, C++, ", "").replace("AWS, ", "").replace("Git, ", "")
  const tree=useRef(null)
  const related=relatedTo(skill)
  const names=[...colony.skills,...additional[index]]
  useEffect(()=>{
    const node=tree.current
    return subscribeDepth(()=>{
      const top=node.getBoundingClientRect().top
      node.style.setProperty('--growth',Math.max(0,Math.min(1,(innerHeight-top)/(innerHeight*.46))))
    })
  },[])
  function pick(name,event) {
    setSkill(name)
    window.dispatchEvent(new CustomEvent('reef-pick',{detail:event.currentTarget}))
  }
  function select(i) {
    setIndex(i)
    setSkill(colonies[i].skills[0])
    setVisited(prev => prev.includes(i) ? prev : [...prev,i])
  }

  return <section tabIndex={-1} id={id} className="reef" aria-labelledby="reef-title" style={{'--tint':colony.color}}>
    <header>
      <p className="log-label">02 &nbsp; / &nbsp; Coral kingdom · 150 m</p>
      <h2 id="reef-title">The skills <em>reef.</em></h2>
      <p>Choose a family, then a coral. Skills used together light up.</p>
    </header>
    <div className="reef-map reef-families" role="group" aria-label="Skill families">
      <SceneArt small={small} large={large} />
      {colonies.map(({name,color,skills},i) =>
        <button key={name} data-linked={skills.some(s=>related.has(s))} style={{'--coral':color}} aria-pressed={i===index} onClick={() => select(i)}>
          <span className="locator" aria-hidden="true"/>
          <span>{name}</span>
        </button>)}
    </div>
    <div ref={tree} className="coral-bed" role="group" aria-label={colony.name+' skills'}>
      {names.map((name,i)=><Coral key={name} index={i} name={name} linked={related.has(name)}
        active={skill===name} onPick={event=>pick(name,event)}/>)}
    </div>
    <div className="reef-record">
      <div>
        <div className="log-label">{colony.name} · {visited.length} / {colonies.length} explored</div>
        <p className="reef-neighbors">{related.size?'Used with '+[...related].join(' · '):skill==='C++'?'600/600 in C++ programming on TCS iON NQT-IT.':'I’m familiar with '+skill+'. No featured project lists it yet.'}</p>
        {other && <p>Also familiar with {other}.</p>}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="log-label">{skill} · {matches.length} {matches.length === 1 ? 'project' : 'projects'}</div>
        <div className="reef-projects" key={skill}>
          {matches.map(p => <a key={p.title} href={p.links[0].url} target="_blank" rel="noreferrer"
            title={p.summary} aria-label={p.title+' source on GitHub'}>{p.title} ↗</a>)}
        </div>
        <p>{!matches.length ? 'Browse the full collection.' : matches.length === 1 ? matches[0].summary : 'Choose a project to view its source.'} <a href="#projects">All projects ↓</a></p>
      </div>
    </div>
  </section>
}
