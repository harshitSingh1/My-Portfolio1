import Achievements from './Achievements'
import { useLayoutEffect } from 'react'
import Skills from './Skills'
import Experience from './Experience'
import Projects from './Projects'
import Contact from './Contact'

export default function Depths() {
  useLayoutEffect(() => {
    // A direct link or first navigation can precede the chunk.
    const id = location.hash.slice(1)
    if (['skills', 'experience', 'projects', 'achievements', 'contact'].includes(id)) {
      const target = document.getElementById(id)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  return (
    <>
      <Skills id="skills" />
      <Experience id="experience" />
      <Projects id="projects" />
      <Achievements id="achievements" />
      <Contact id="contact" />
    </>
  )
}
