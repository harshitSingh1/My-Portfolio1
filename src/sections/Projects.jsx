import { mark } from '../ocean/ledger'
import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { projects } from '../data/projects'
import { districts } from '../data/districts'
import SceneArt from '../ocean/SceneArt'
import Building from '../ocean/Building'
import Demo from './CityDemo'
import small from '../assets/city840.webp'
import large from '../assets/city1672.webp'
import '../ocean/city.css'

const images = import.meta.glob('../generated/*-{384,768}.webp', { eager: true, import: 'default' })
const preview = (name, width) => images[`../generated/${name}-${width}.webp`]


function Headlight({target}) {
  const beam=useRef(null)
  useEffect(()=>{
    if(!target) return
    const sub=document.querySelector('.subo-position')
    const ray=beam.current
    if(!sub || !ray) return
    function align(){
      const a=sub.getBoundingClientRect(),b=target.getBoundingClientRect()
      const x=a.left+a.width/2,y=a.top+a.height/2
      const dx=b.left+b.width/2-x,dy=b.top+b.height*.41-y
      ray.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(dy,dx)+'rad)'
      ray.style.width=Math.hypot(dx,dy)+'px'
      ray.hidden=b.bottom<0 || b.top>innerHeight
    }
    align()
    window.addEventListener('scroll',align,{passive:true})
    window.addEventListener('resize',align)
    return ()=>{
      window.removeEventListener('scroll',align)
      window.removeEventListener('resize',align)
    }
  },[target])
  return target?createPortal(<div className="subo-beam" aria-hidden="true" ref={beam}/>,document.body):null
}

export default function Projects({id}) {
  const [index,setIndex]=useState(0)
  const [target,point]=useState(null)
  const [demo,setDemo]=useState(false)
  const [approach,setApproach]=useState(false)
  const grid=useRef(null)
  const panel=useRef(null)
  const timer=useRef(null)
  const project=projects[index]
  const [building,color]=districts[project.image]
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function open(i,event) {
    const node=event.currentTarget
    node.focus({preventScroll:true})
    const map=grid.current
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches || map.closest('[data-paused=true]')
    const origin=node.getBoundingClientRect(),box=map.getBoundingClientRect()
    map.style.transformOrigin=(origin.left+origin.width/2-box.left)+'px '+(origin.top+origin.height/2-box.top)+'px'
    clearTimeout(timer.current)
    mark("projects",projects[i].image)
    setIndex(i)
    setDemo(false)
    point(null)
    setApproach(!still)
    timer.current=setTimeout(()=>{
      if(!map.contains(document.activeElement) && document.activeElement!==document.body) {setApproach(false);return}
      setApproach(false)
      const view=panel.current
      view.focus({preventScroll:true})
      view.scrollIntoView({block:'start',behavior:still?'instant':'smooth'})
    },still?0:320)
  }
  function back(){
    const node=grid.current.children[index]
    node.focus({preventScroll:true})
    node.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches || node.closest('[data-paused=true]')?'instant':'smooth'})
  }
  return <section tabIndex={-1} id={id} className="ruins metropolis" aria-labelledby="projects-title" style={{'--signal':color}}>
    <header>
      <SceneArt small={small} large={large}/>
      <p className="log-label">04 / Projects · 1,000 m</p>
      <h2 id="projects-title">The sunken <em>city.</em></h2>
      <p>Choose a building to explore its project and try a mini demo.</p>
      <div className="city-view">
        <div ref={grid} role="group" aria-label="Select a project" className="city-index" data-zoom={approach}>
          {projects.map((item,i)=><button key={item.image} type="button" style={{'--glow':districts[item.image][1]}}
            aria-pressed={index===i} aria-controls="city-display"
            onMouseEnter={e=>point(e.currentTarget)} onMouseLeave={()=>point(null)}
            onFocus={e=>point(e.currentTarget)} onBlur={()=>point(null)} onClick={e=>open(i,e)}>
            <Building item={item}/>
            <span>{item.title}</span><small>{districts[item.image][0]}</small>
          </button>)}
        </div>
      </div>
      <Headlight target={target}/>
    </header>
    <div className="archive" id="city-display" ref={panel} tabIndex={-1} role="region"
      aria-labelledby="building-name" onKeyDown={e=>{if(e.key==='Escape' && e.target.tagName!=='SELECT') back()}}>
      <div className="city-toolbar">
        <button type="button" onClick={back}>↑ City map</button>
        <div role="group" aria-label="Project display">
          <button aria-pressed={!demo} onClick={()=>setDemo(false)}>Preview</button>
          <button aria-pressed={demo} onClick={()=>setDemo(true)}>Try mini demo</button>
        </div>
      </div>
      <article key={project.image}>
        <div className="project-screen">
          {demo?<Demo name={project.image}/>:project.homepage?
            <img src={project.homepage} width="1152" height="580" loading="lazy" decoding="async" alt={project.title+' homepage'}/>:
            <img src={preview(project.image,768)} srcSet={preview(project.image,384)+' 384w, '+preview(project.image,768)+' 768w'}
              sizes="(max-width: 900px) 88vw, 42vw" loading="lazy" decoding="async" alt={project.title+' interface'}/>}
          <ul aria-label="Technologies">{project.technologies.map((tool,i)=>
            <li key={tool} style={{'--delay':(-1.2*i)+'s','--orbit':(-48*i/project.technologies.length)+'s'}}>{tool}</li>)}</ul>
        </div>
        <div>
          <p className="log-label">0{index+1} / 08 · {building}</p>
          <h3 id="building-name">{project.title}</h3>
          <p>{project.summary}</p>
          <div className="city-links">
            {project.links.map(link=><a key={link.url} href={link.url} target="_blank" rel="noreferrer">
              {link.text==='Code'?'GitHub':'Live site'} ↗
            </a>)}
          </div>
          <details><summary>How I built it</summary><p>{project.description}</p></details>
        </div>
      </article>
    </div>
  </section>
}
