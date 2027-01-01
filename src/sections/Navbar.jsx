import { useEffect, useRef, useState } from 'react'
import { Menu, X, User, Code, Briefcase, LayoutGrid, Trophy, Mail } from 'lucide-react'
import { subscribeDepth, zones } from '../ocean/depth'

const icons = {about: User, skills: Code, experience: Briefcase, projects: LayoutGrid, achievements: Trophy, contact: Mail}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('home')
  const toggle = useRef(null)
  const gauge = useRef(null)
  const header = useRef(null)

  useEffect(() => subscribeDepth(({id, meters, progress, y}) => {
    setCurrent(id)
    header.current.classList.toggle('submerged', y > 36)
    gauge.current.style.setProperty('--progress', progress)
    gauge.current.firstElementChild.textContent = String(meters).padStart(4,'0') + ' m'
  }), [])

  useEffect(() => {
    if (!open) return
    const closeOutside = event => {
      if (!header.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  return <>
    <header id="ocean-nav" ref={header} className={'expedition' + (open ? ' expanded' : '')}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          toggle.current.focus()
        }
      }}>
      <a className="shell-home" href="#home" aria-label="Return to the surface"><svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 20Q0 7 10 8Q18 0 26 8Q36 7 32 20L18 24Z M10 8L18 23L26 8 M18 6V21"/><circle cx="18" cy="20" r="4" fill="#ffe2ab"/><path d="M4 21Q18 32 32 21Q26 38 4 21" fill="#17647a"/></svg><span className="finish-tip">Surface ↑</span></a>
      <button ref={toggle} aria-label="Toggle navigation" aria-expanded={open}
        aria-controls="dive-links" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <nav id="dive-links" aria-label="Portfolio">
        {zones.slice(1).map(([id]) => {
          const Icon = icons[id]
          return <a key={id} href={'#'+id} aria-current={current===id ? 'location' : undefined}
             onClick={() => setOpen(false)}><Icon aria-hidden="true" size={17} strokeWidth={1.8} />{id}</a>
        })}
      </nav>
    </header>
    <aside className="bathymeter" aria-label="Dive depth" ref={gauge}>
      <span>0000 m</span>
      <div className="scale" aria-hidden="true"><i /></div>
      <small>{zones.find(([id]) => id === current)[1]}</small>
    </aside>
  </>
}
