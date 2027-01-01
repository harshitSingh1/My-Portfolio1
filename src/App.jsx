import { X } from 'lucide-react'
import './ocean/discovery.css'
import { Recovery } from './Recovery'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Navbar from './sections/Navbar'
import Hero from './sections/Hero'
import About from './sections/About'
const SmallFishSwarm = lazy(() => import('./components/SmallFishSwarm'))
const Crossing = lazy(() => import('./ocean/Crossing'))
const Companion = lazy(() => import('./ocean/Companion'))
const Finish=lazy(()=>import('./ocean/Finish'))
const Expedition=lazy(()=>import('./ocean/Expedition'))
const Terminal = lazy(() => import('./sections/Terminal'))
const Depths = lazy(() => import('./sections/Depths'))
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
  // Let the hero paint first. Buffer the first feeding gesture during import.
  const [schoolReady, setSchoolReady] = useState(false)
  const firstFeed = useRef(null)
  useEffect(() => {
    if (schoolReady) return
    let timer
    const start = () => setSchoolReady(true)
    const afterLoad = () => { timer = setTimeout(start, 650) }
    function wake(event) {
      firstFeed.current = event
      start()
    }
    if (document.readyState === 'complete') afterLoad()
    else window.addEventListener('load', afterLoad)
    window.addEventListener('pointermove', wake)
    window.addEventListener('click', wake)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('load', afterLoad)
      window.removeEventListener('pointermove', wake)
      window.removeEventListener('click', wake)
    }
  }, [schoolReady])
  const dialog = useRef(null)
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
      <Recovery fallback={null}><Suspense fallback={null}><Finish/></Suspense></Recovery>
      <Recovery fallback={null}>
        <Suspense fallback={null}>{schoolReady && !paused && <SmallFishSwarm firstFeed={firstFeed} />}</Suspense>
      </Recovery>
      <Recovery fallback={null}>
        <Suspense fallback={null}><Crossing paused={paused} /></Suspense>
      </Recovery>
      <Recovery fallback={null}>
        <Suspense fallback={null}><Companion paused={paused} /></Suspense>
      </Recovery>
      <Recovery fallback={null}><Suspense fallback={null}><Expedition/></Suspense></Recovery>
      <main id="main" tabIndex={-1} className="relative z-10">
        <Hero id="home" paused={paused} setPaused={setPaused} />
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
