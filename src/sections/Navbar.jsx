import { useEffect, useRef, useState } from 'react'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { subscribeDepth, zones } from '../ocean/depth'
import wave from '../assets/wave.svg'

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
    <header ref={header} className={'expedition' + (open ? ' expanded' : '')}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          toggle.current.focus()
        }
      }}>
      <a href="#home" className="signature" aria-label="Harshit Singh, back to surface" onClick={() => setOpen(false)}>
        <img src={wave} width="34" height="34" alt="" /> Harshit Singh
      </a>
      <a className="recruit-link" href="./recruiter.html">Recruiter mode <ArrowUpRight size={15} aria-hidden="true" /></a>
      <button ref={toggle} aria-label="Toggle navigation" aria-expanded={open}
        aria-controls="dive-links" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <nav id="dive-links" aria-label="Portfolio">
        {zones.slice(1).map(([id]) =>
          <a key={id} href={'#'+id} aria-current={current===id ? 'location' : undefined}
             onClick={() => setOpen(false)}>{id}</a>)}
      </nav>
    </header>
    <aside className="bathymeter" aria-label="Dive depth" ref={gauge}>
      <span>0000 m</span>
      <div className="scale" aria-hidden="true"><i /></div>
      <small>{zones.find(([id]) => id === current)[1]}</small>
    </aside>
  </>
}
