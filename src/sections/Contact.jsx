import { useRef, useState } from 'react'
import SceneArt from '../ocean/SceneArt'
import small from '../assets/station840.webp'
import large from '../assets/station1672.webp'
import { socials } from '../data/commands'

const service = import.meta.env.VITE_EMAILJS_SERVICE_ID
const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
const configured = Boolean(service && template && publicKey)
const inbox = 'sharshitsingh007@gmail.com'

export default function Contact({ id }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const busy = useRef(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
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

  return <section tabIndex={-1} id={id} className="station" aria-labelledby="contact-title">
    <SceneArt small={small} large={large} />
    <header>
      <p className="log-label">06 / Deep sea observatory · 4,000 m</p>
      <h2 id="contact-title">Let’s <em>talk.</em></h2>
      <p>Have a role in mind or a project to build together?</p>
    </header>
    <div className="transmitter">
      {isSubmitted ? <div role="status">
        <h3>Message sent.</h3>
        <button onClick={() => setIsSubmitted(false)}>Write another message</button>
      </div> :
        <form onSubmit={handleSubmit} aria-busy={sending}>
          <label>Your name
            <input name="name" autoComplete="name" maxLength={100} required disabled={sending}
              value={formData.name} onChange={handleChange} />
          </label>
          <label>Email address
            <input name="email" type="email" autoComplete="email" maxLength={254} required disabled={sending}
              value={formData.email} onChange={handleChange} />
          </label>
          <label>Message
            <textarea name="message" rows={4} maxLength={1500} required disabled={sending}
              value={formData.message} onChange={handleChange} />
          </label>
          {!configured && <p>Your email app will open with a draft. Press Send there, or use my email address below.</p>}
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={sending}>
            {sending ? 'Sending…' : configured ? 'Send message ↗' : 'Open email draft ↗'}
          </button>
        </form>}
      <a href={'mailto:'+inbox}>{inbox}</a>
    </div>
    <footer>
      <div>
        <a href="tel:+916394441778">+91 6394441778</a>
        <span>Greater Noida, Uttar Pradesh, India</span>
      </div>
      <div>
        {[...socials.slice(1), ['Medium','https://medium.com/@sharshitsingh007'], ['X','https://x.com/HarshitSingh157']].map(([name,url]) =>
          <a key={name} href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}
      </div>
      <a href="#home">Return to surface ↑</a>
    </footer>
  </section>
}
