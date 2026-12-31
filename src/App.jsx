import { Component, lazy, Suspense, useEffect, useState } from 'react'
import Navbar from './sections/Navbar'
import Hero from './sections/Hero'
import About from './sections/About'
import Skills from './sections/Skills'
import Experience from './sections/Experience'
import Projects from './sections/Projects'
import Contact from './sections/Contact'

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
        <Skills id="skills" />
        <Experience id="experience" />
        <Projects id="projects" />
        <Contact id="contact" />
      </main>
    </div>
  )
}
