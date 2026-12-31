import { useState } from 'react'
import { projects } from '../data/projects'
import SceneArt from '../ocean/SceneArt'
import small from '../assets/city840.webp'
import large from '../assets/city1672.webp'

const images = import.meta.glob('../generated/*-{384,768}.webp', { eager: true, import: 'default' })
const preview = (name, width) => images[`../generated/${name}-${width}.webp`]

export default function Projects({ id }) {
  const [index, setIndex] = useState(0)
  const project = projects[index]
  return <section tabIndex={-1} id={id} className="ruins" aria-labelledby="projects-title">
    <header>
      <SceneArt small={small} large={large} />
      <p className="log-label">04 / Projects · 1,000 m</p>
      <h2 id="projects-title">The sunken <em>city.</em></h2>
    </header>
    <div className="archive">
      <div role="group" aria-label="Select a project" className="city-index">
        {projects.map((item,i) =>
          <button key={item.image} aria-pressed={i === index} onClick={() => setIndex(i)}>
            <span>{String(i+1).padStart(2,'0')}</span>{item.title}
          </button>)}
      </div>
      <div aria-live="polite">
        <article key={project.image}>
          {project.features ? <div className={'project-art '+project.image}>
            <strong>{project.title}</strong>
            {project.features.map((feature,i) => <span key={feature}>0{i+1} · {feature}</span>)}
          </div> : <img src={preview(project.image,768)}
            srcSet={preview(project.image,384)+' 384w, '+preview(project.image,768)+' 768w'}
            sizes="(max-width: 760px) 88vw, 42vw" loading="lazy" decoding="async"
            alt={project.title+' interface'} />}
          <div>
            <p className="log-label">Project {index+1} / {projects.length}</p>
            <h3>{project.title}</h3>
            <p>{project.summary}</p>
            <ul>{project.technologies.map(tool => <li key={tool}>{tool}</li>)}</ul>
            <div className="city-links">
              {project.links.map(link =>
                <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                  {link.text === 'Code' ? 'GitHub' : 'Live demo'} ↗
                </a>)}
            </div>
            <details><summary>How I built it</summary><p>{project.description}</p></details>
          </div>
        </article>
      </div>
    </div>
  </section>
}
