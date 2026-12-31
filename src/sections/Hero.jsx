import { useEffect, useRef } from 'react'
import { ArrowDown, TerminalSquare } from 'lucide-react'
import { subscribeDepth } from '../ocean/depth'
import surface from '../assets/surface-1672.webp'
import small from '../assets/surface-960.webp'
import '../ocean/surface.css'



export default function Hero({ id, paused, setPaused, openTerminal }) {
  const scene = useRef(null)
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    return subscribeDepth(({dive}) => {
      const still = paused || reduced.matches
      scene.current.style.setProperty('--dive', still ? 0 : dive)
      scene.current.querySelector('.surface-foot').inert = !still && dive > .1
      scene.current.classList.toggle('still', paused || dive >= 1)
    })
  }, [paused])

  return (
    <section tabIndex={-1} id={id} ref={scene} className="surface">
      <div className="seascape" aria-hidden="true">
        <picture>
          <source media="(max-width: 600px)" srcSet={small} />
          <img src={surface} srcSet={small+' 960w, '+surface+' 1672w'} sizes="100vw"
          fetchPriority="high" alt="" width="1672" height="941" />
        </picture>
        <div className="shafts" />
        <div className="plankton">
          {Array.from({length: 28}, (_, i) => <i key={i} style={{
            left: (i * 37 % 100) + '%', top: (42 + (i * 13 % 58)) + '%',
            animationDelay: -i * 1.7 + 's', animationDuration: 6 + i % 7 + 's',
            '--z': (i % 6) * 45 + 'px',
          }} />)}
        </div>
      </div>
      <div className="surface-copy">
        <p>Harshit Singh <span>/</span> Software Engineer</p>
        <h1 aria-label="Harshit Singh, Software Engineer. Beneath the surface.">Beneath the<br/><em>surface.</em></h1>
        <p className="inspiration">I chose the ocean because it reminds me of learning to code. Every time I dive deeper, I find another question worth exploring.</p>
        <div className="surface-actions">
          <a href="#projects">Explore my work <ArrowDown size={18}/></a>
          <button onClick={openTerminal}>
            <TerminalSquare size={17}/> Terminal
          </button>
        </div>
      </div>
      <div className="surface-foot">
        <a href="#about"><ArrowDown size={15}/> Scroll to dive</a>
        <button className="motion-toggle" onClick={() => setPaused(!paused)}>
          {paused ? 'Resume motion' : 'Pause motion'}
        </button>
      </div>
    </section>
  )
}
