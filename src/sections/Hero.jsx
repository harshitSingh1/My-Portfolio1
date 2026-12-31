import { Recovery } from '../Recovery'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDown, TerminalSquare, X } from 'lucide-react'
import { subscribeDepth } from '../ocean/depth'
import surface from '../assets/surface-1672.webp'
import small from '../assets/surface-960.webp'
import '../ocean/surface.css'

const Terminal = lazy(() => import('./Terminal'))

export default function Hero({ id, paused, setPaused }) {
  const scene = useRef(null)
  const dialog = useRef(null)
  const [started, setStarted] = useState(false)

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
    <section id={id} ref={scene} className="surface">
      <div className="seascape" aria-hidden="true">
        <img src={surface} srcSet={small+' 960w, '+surface+' 1672w'} sizes="100vw"
          fetchPriority="high" alt="" width="1672" height="941" />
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
        <h1>Beneath the<br/><em>surface.</em></h1>
        <div className="surface-actions">
          <a href="#projects">Explore my work <ArrowDown size={18}/></a>
          <button onClick={() => { setStarted(true); dialog.current.showModal() }}>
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
      <dialog ref={dialog} aria-label="Portfolio terminal" className="console-dialog"
        onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
        <button className="close-console" aria-label="Close terminal" onClick={() => dialog.current.close()}><X size={18}/></button>
        {started && (
          <Recovery fallback={<p className="p-12">Terminal unavailable. Close this window to keep exploring.</p>}>
            <Suspense fallback={<p className="p-12">Opening terminal…</p>}><Terminal /></Suspense>
          </Recovery>
        )}
      </dialog>
    </section>
  )
}
