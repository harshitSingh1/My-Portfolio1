import { useEffect, useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import { subscribeDepth } from '../ocean/depth'
import surface from '../assets/surface-1672.webp'
import small from '../assets/surface-960.webp'
import '../ocean/surface.css'



export default function Hero({ id, paused, setPaused }) {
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
      <div className="surface-copy ocean-story">
        <h1><span>The ocean rewards</span>{' '}<em>curiosity.</em></h1>
        <p>So does learning.</p>
        <p>Every dive reveals a little more.</p>
        <p>This is my ocean of projects, each one a question I learned to answer with code.</p>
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
