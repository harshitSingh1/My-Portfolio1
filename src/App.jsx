import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import Navbar from './sections/Navbar'
import Hero from './sections/Hero'
import About from './sections/About'
const Depths = lazy(() => import('./sections/Depths'))
const Ocean = lazy(() => import('./components'))

export class Recovery extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function Background() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  return ready && (
    <Recovery fallback={null}>
      <Suspense fallback={null}><Ocean /></Suspense>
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
  useEffect(() => {
    // Native fragment navigation may have run before React created the target.
    const target = document.getElementById(location.hash.slice(1))
    if (target && !window.scrollY) target.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <div className="relative">
      <Navbar />
      <Background />
      <main className="relative z-10 pt-16">
        <Hero id="home" />
        <About id="about" />
        <DeferredSections />
      </main>
    </div>
  )
}
