import Companion from './ocean/Companion'
import Crossing from './ocean/Crossing'
import { Recovery } from './Recovery'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Navbar from './sections/Navbar'
import Hero from './sections/Hero'
import About from './sections/About'
const Depths = lazy(() => import('./sections/Depths'))
const Ocean = lazy(() => import('./components'))

function Background({ paused }) {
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
      <Suspense fallback={null}><Ocean paused={paused} /></Suspense>
    </Recovery>
  )
}

function DeferredSections() {
  const marker = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (ready) return
    const followLink = () => {
      if (['#skills', '#experience', '#projects', '#contact'].includes(location.hash)) setReady(true)
    }
    followLink()
    if (!('IntersectionObserver' in window)) {
      setReady(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setReady(true)
    }, { rootMargin: '1000px' })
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
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    // Native fragment navigation may have run before React created the target.
    const target = document.getElementById(location.hash.slice(1))
    if (target && !window.scrollY) target.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <div className="relative isolate">
      <Navbar />
      <Recovery fallback={null}>
        <Crossing paused={paused} />
        <Companion paused={paused} setPaused={setPaused} />
      </Recovery>
      <Background paused={paused} />
      <main className="relative z-10">
        <Hero id="home" paused={paused} setPaused={setPaused} />
        <About id="about" />
        <DeferredSections />
      </main>
    </div>
  )
}
