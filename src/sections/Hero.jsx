import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { subscribeDepth } from '../ocean/depth'
import surface from '../assets/surface-1672.webp'
import small from '../assets/surface-960.webp'
import '../ocean/surface.css'
import { wake } from '../ocean/wake'

function SunlitName({ still }) {
  function bounce(event) {
    if (still) return
    const letter = event.target.closest('[data-letter]')
    const glyphs = letter ? [letter] : event.currentTarget.querySelectorAll('[data-letter]')
    glyphs.forEach((glyph, index) => {
      glyph.getAnimations().forEach(animation => animation.cancel())
      glyph.animate?.([
        { translate: '0 0' }, { translate: '0 -.51em', offset: .32 },
        { translate: '0 .09em', offset: .65 }, { translate: '0 -.045em', offset: .83 },
        { translate: '0 0' },
      ], { duration: 690, delay: index * 37, easing: 'ease-in-out' })
    })
  }
  return (
    <button type="button" className="sunlit-name" onClick={bounce} disabled={still}
      aria-label="Harshit Singh" title="Make the letters float">
      <svg viewBox="0 0 60 30" aria-hidden="true">
        <path fill="#ffb977" d="M0 2 16 10Q37 -9 59 15Q37 39 16 20L0 28 5 15Z" />
        <path fill="#fff1cf" d="M24 6Q17 15 24 24L30 26Q23 15 30 4Z" />
        <circle cx="47" cy="12" r="2.5" fill="#02354b" />
      </svg>
      {Array.from('Harshit Singh', (letter, i) =>
        <span key={i} aria-hidden="true" data-letter={letter}
          style={{'--phase': i * 1.27 + 'rad'}}>{letter === ' ' ? '\u00a0' : letter}</span>)}
    </button>
  )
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
      root.style.setProperty('--bend', Math.sin(approach * Math.PI))
      root.querySelector('.sunlit-name').inert = approach > .87
    })
    return () => {
      stop()
      stopWake()
      reduced.removeEventListener('change', sync)
      root.querySelectorAll('[data-letter]').forEach(el => el.getAnimations().forEach(a => a.cancel()))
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
        <div className="shafts" />
        <div className="plankton">
          {Array.from({length: 28}, (_, i) => <i key={i} style={{
            left: (i * 37 % 100) + '%', top: (42 + (i * 13 % 58)) + '%',
            animationDelay: -i * 1.7 + 's', animationDuration: 6 + i % 7 + 's',
            '--z': (i % 6) * 45 + 'px',
          }} />)}
        </div>
      </div>
      <SunlitName still={paused || reduce} />
      <div className="surface-copy ocean-story">
        <Passage as="h1" start={0}>The ocean holds endless mysteries.</Passage>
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
