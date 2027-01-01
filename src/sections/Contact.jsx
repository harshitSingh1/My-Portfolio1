import { Mail, Phone, MapPin, Send, Github, Linkedin, BookOpen, Twitter, User, CheckCircle2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Angler, Ascent, Bottle, Viewport } from '../ocean/Observatory'
import Seabed from '../components/Seabed'
import { socials } from '../data/commands'

const service = import.meta.env.VITE_EMAILJS_SERVICE_ID
const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
const configured = Boolean(service && template && publicKey)
const inbox = 'sharshitsingh007@gmail.com'

const platforms = [
  [...socials[1], Github], [...socials[2], Linkedin],
  ['Medium','https://medium.com/@sharshitsingh007', BookOpen],
  ['X','https://x.com/HarshitSingh157', Twitter],
]

export default function Contact({ id }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [copy,setCopy]=useState('')
  const copyTimer=useRef(null)
  useEffect(()=>()=>clearTimeout(copyTimer.current),[])
  async function copyEmail(){
    clearTimeout(copyTimer.current)
    try{await navigator.clipboard.writeText(inbox);setCopy('✉ Email copied')}
    catch{setCopy('Copy manually: '+inbox)}
    copyTimer.current=setTimeout(()=>setCopy(''),4000)
  }
  const busy = useRef(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  function followField(e) {
    const field=e.target
    if (!field.matches('input,textarea')) return
    const box=field.getBoundingClientRect()
    const parent=e.currentTarget
    parent.style.setProperty('--angler-y',box.top-parent.getBoundingClientRect().top+24+'px')
  }

  const handleChange = (e) => {
    const lamp=e.target.closest('.transmitter')?.querySelector('.typing-lamp')
    if(lamp && !lamp.closest('[data-paused=true]') && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      lamp.getAnimations().forEach(a=>a.cancel())
      lamp.animate([{opacity:1,scale:1.65},{opacity:.45,scale:1}],340)
    }
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy.current) return
    const name = formData.name.trim()
    const email = formData.email.trim()
    const message = formData.message.trim()
    if (!name || !email || !message) {
      setError('Please complete all fields.')
      return
    }
    setError('')
    if (!configured) {
      const body = encodeURIComponent(`${message}\n\n${name}\n${email}`)
      window.location.href = `mailto:${inbox}?subject=Portfolio%20inquiry&body=${body}`
      return
    }
    busy.current = true
    setSending(true)
    try {
      const { send } = await import('@emailjs/browser')
      const response = await send(service, template, { name, email, reply_to: email, message }, { publicKey })
      if (response.status !== 200) throw new Error('Delivery request rejected')
      setIsSubmitted(true)
      setFormData({ name: '', email: '', message: '' })
    } catch {
      setError(`Unable to confirm sending. Your draft is preserved. Try again or email ${inbox}.`)
    } finally {
      busy.current = false
      setSending(false)
    }
  };

  return <section tabIndex={-1} id={id} className="station observatory" aria-labelledby="contact-title">
    <Seabed/>
    <Viewport/>
    <header>
      <p className="log-label">06 / Deep-sea observatory · 4,000 m</p>
      <h2 id="contact-title">Let’s <em>Connect</em></h2>
    </header>
    <div className="connect-grid">
      <div className="contact-cards">
        <a href={'mailto:'+inbox}><Mail/><h3>Email</h3><span>sharshitsingh007<wbr/>@gmail.com</span></a>
        <a href="tel:+916394441778"><Phone/><h3>Phone</h3><span>+91 63944 41778</span></a>
        <div><MapPin/><h3>Location</h3><span>Greater Noida, Uttar Pradesh, India</span></div>
        <a href="#contact-name" onClick={e=>{
          e.preventDefault()
          setIsSubmitted(false)
          requestAnimationFrame(()=>document.getElementById('contact-name')?.focus())
        }}><Send/><h3>Inquiries</h3><span>Have a role or project in mind? Send me a message ↗</span></a>
        <button type="button" className="copy-address" aria-live="polite" data-copied={copy.startsWith('✉')} onClick={copyEmail}>{copy || 'Copy email address'}</button>
        <div className="social-strip"><h3>Follow me</h3>
          <div>{platforms.map(([name,url,Icon]) =>
            <a key={name} aria-label={name} title={name} href={url} target="_blank" rel="noreferrer"><Icon/></a>)}</div>
        </div>
      </div>
      <div className="transmitter" onFocus={followField}>
      <i className="typing-lamp" aria-hidden="true"/>
      {!isSubmitted && <Angler/>}
      {isSubmitted ? <div role="status">
        <Bottle/><CheckCircle2/><h3>Message sent.</h3>
        <button onClick={() => setIsSubmitted(false)}>Write another message</button>
      </div> :
        <form onSubmit={handleSubmit} aria-busy={sending}>
          <label>Your name <User/>
            <input id="contact-name" placeholder="Your full name" name="name" autoComplete="name" maxLength={100} required disabled={sending}
              value={formData.name} onChange={handleChange} />
          </label>
          <label>Email address <Mail/>
            <input placeholder="you@example.com" name="email" type="email" autoComplete="email" maxLength={254} required disabled={sending}
              value={formData.email} onChange={handleChange} />
          </label>
          <label>Message <Send/>
            <textarea placeholder="Tell me about your idea…" name="message" rows={4} maxLength={1500} required disabled={sending}
              value={formData.message} onChange={handleChange} />
          </label>
          {!configured && <p>Your email app will open with a draft. Press Send there, or use the email link.</p>}
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={sending}>
            <Send size={18}/> {sending ? 'Sending…' : configured ? 'Send message ↗' : 'Open email draft ↗'}
          </button>
        </form>}
      </div>
    </div>
    <Ascent/>
  </section>
}
