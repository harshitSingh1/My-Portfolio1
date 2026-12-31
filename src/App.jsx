import SmallFishSwarm from './components/SmallFishSwarm'
import { X } from 'lucide-react'
import './ocean/discovery.css'
import Companion from './ocean/Companion'
import Crossing from './ocean/Crossing'
import { Recovery } from './Recovery'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Navbar from './sections/Navbar'
import Hero from './sections/Hero'
import About from './sections/About'
const Terminal = lazy(() => import('./sections/Terminal'))
const Depths = lazy(() => import('./sections/Depths'))
const Ocean = lazy(() => import('./components'))

function Background() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setReady(true)
      return
    }
    const sentinel = document.getElementById('about')
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
        setReady(true)
        observer.disconnect()
      }
    }, { rootMargin: '0px 0px -10% 0px' })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])
  return ready && (
    <Recovery fallback={null}>
      <Suspense fallback={null}><Ocean paused={false} /></Suspense>
    </Recovery>
  )
}

function DeferredSections() {
  const marker = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (ready) return
    const followLink = () => {
      if (['#skills', '#experience', '#projects', '#achievements', '#contact'].includes(location.hash)) setReady(true)
    }
    followLink()
    if (!('IntersectionObserver' in window)) {
      setReady(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setReady(true)
    }, { rootMargin: '45% 0px' })
    observer.observe(marker.current)
    window.addEventListener('hashchange', followLink)
    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', followLink)
    }
  }, [ready])

  if (!ready) return <div ref={marker} aria-hidden="true" />
  return (
    <Recovery fallback={
      <p className="p-8 text-center" role="alert">
        Couldn’t load more sections. <button className="underline" onClick={() => location.reload()}>Reload</button>
        {' or '}<a className="underline" href="mailto:sharshitsingh007@gmail.com">email Harshit</a>.
      </p>
    }>
      <Suspense fallback={<p className="p-8 text-center" role="status">Loading more sections…</p>}>
        <Depths />
      </Suspense>
    </Recovery>
  )
}

export default function App() {
  const dialog = useRef(null)
  const [lightweight, setLightweight] = useState(true)
  useEffect(() => {
    const media = matchMedia('(max-width: 900px), (prefers-reduced-motion: reduce)')
    const sync = () => setLightweight(media.matches || Boolean(navigator.connection?.saveData))
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  const [started, setStarted] = useState(false)
  function openTerminal() {
    setStarted(true)
    dialog.current.showModal()
    dialog.current.querySelector('input')?.focus()
  }
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    // Native fragment navigation may have run before React created the target.
    const target = document.getElementById(location.hash.slice(1))
    if (target && !window.scrollY) target.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <div className="relative isolate" data-paused={paused}>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Navbar />
      <Recovery fallback={null}>
        {!paused && <SmallFishSwarm />}
        <Crossing paused={paused} />
        <Companion paused={paused} setPaused={setPaused} />
      </Recovery>
      {!paused && !lightweight && <Background />}
      <main id="main" tabIndex={-1} className="relative z-10">
        <Hero openTerminal={openTerminal} id="home" paused={paused} setPaused={setPaused} />
        <About id="about" openTerminal={openTerminal} />
        <DeferredSections />
      </main>
      <dialog ref={dialog} aria-label="Portfolio terminal" className="console-dialog"
        onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
        <button className="close-console" aria-label="Close terminal" onClick={() => dialog.current.close()}><X size={18}/></button>
        {started && (
          <Recovery fallback={<p className="p-12">Terminal unavailable. Close this window to keep exploring.</p>}>
            <Suspense fallback={<p className="p-12">Opening terminal…</p>}><Terminal /></Suspense>
          </Recovery>
        )}
      </dialog>
    </div>
  )
}
