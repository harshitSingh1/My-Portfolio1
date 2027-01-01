import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { subscribeDepth } from '../ocean/depth'
import surface from '../assets/surface-1672.webp'
import small from '../assets/surface-960.webp'
import '../ocean/surface.css'
import { wake } from '../ocean/wake'

function WaveTitle() {
  return <h1 className="wave-title" aria-label="The ocean holds endless mysteries.">
    {['The','ocean','holds','endless','mysteries.'].map((word,i)=>
      <span key={word} aria-hidden="true">{i?' ':''}<b>{Array.from(word,(letter,j)=>
        <i key={j} style={{'--delay':(i*182+j*30)+'ms'}}>{letter}</i>)}</b></span>)}
  </h1>
}

// Reserve the full paragraph height while each phrase comes into view.
function Passage({ as: Tag = 'p', start, children }) {
  return <Tag>
    {children.split(' ').map((word, i) =>
      <span key={i} style={{'--at': (start + i * 235) + 'ms'}}>{i ? ' ' : ''}{word}</span>)}
  </Tag>
}

export default function Hero({ id, paused, setPaused }) {
  const scene = useRef(null)
  const [reduce, setReduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduce(reduced.matches)
    reduced.addEventListener('change', sync)
    const root = scene.current
    const stopWake = paused || reduce ? () => {} : wake(root)
    const stop = subscribeDepth(({dive}) => {
      const still = paused || reduced.matches
      scene.current.style.setProperty('--dive', still ? 0 : dive)
      root.classList.toggle('still', still || dive >= 1)
      const approach = still ? 0 : Math.min(1, dive * 2.65)
      root.style.setProperty('--approach', approach)
    })
    return () => {
      stop()
      stopWake()
      reduced.removeEventListener('change', sync)
    }
  }, [paused, reduce])

  return (
    <section tabIndex={-1} id={id} ref={scene} className="surface">
      <div className="seascape" aria-hidden="true">
        <picture>
          <source media="(max-width: 600px)" srcSet={small} />
          <img src={surface} srcSet={small+' 960w, '+surface+' 1672w'} sizes="100vw"
          fetchPriority="high" alt="" width="1672" height="941" />
        </picture>
        <canvas className="wake" aria-hidden="true" />
        <div className="plankton">
          {Array.from({length: 28}, (_, i) => <i key={i} style={{
            left: (i * 37 % 100) + '%', top: (42 + (i * 13 % 58)) + '%',
            animationDelay: -i * 1.7 + 's', animationDuration: 6 + i % 7 + 's',
            '--z': (i % 6) * 45 + 'px',
          }} />)}
        </div>
      </div>
      <div className="surface-copy ocean-story">
        <WaveTitle/>
        <Passage start={1550}>The deeper we dive, the more wonders we uncover.</Passage>
        <Passage start={4100}>Knowledge is no different.</Passage>
        <Passage start={5600}>On the surface, things may seem simple, but as we explore deeper into any subject or idea, we discover layers we never imagined.</Passage>
        <Passage start={11600}>This portfolio is inspired by that journey. It’s a digital ocean that reflects my passion for diving deep into learning, creating, and growing as a developer.</Passage>
      </div>
      <div className="surface-foot">
        <a href="#about"><ArrowDown size={15}/> Scroll to dive</a>
        <button className="motion-toggle" onClick={() => {
          scene.current.classList.add('story-read')
          setPaused(!paused)
        }}>
          {paused ? 'Resume motion' : 'Pause motion'}
        </button>
      </div>
    </section>
  )
}
