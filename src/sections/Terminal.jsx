import { useEffect, useRef, useState } from 'react'
import { commands, respond, socials, experiments } from '../data/commands'

export default function Terminal() {
  const [lab,setLab] = useState(false)
  const [entries,setEntries] = useState([])
  const [value,setValue] = useState('')
  const input = useRef(null)
  const log = useRef(null)
  const history = useRef([])
  const cursor = useRef(0)
  const draft = useRef('')

  useEffect(() => { input.current.focus() }, [])
  useEffect(() => { log.current.scrollTop = log.current.scrollHeight }, [entries])

  function run(raw) {
    const command = raw.trim()
    if (!command) return
    let result = respond(command)
    if (result?.effect) {
      const still=input.current.closest('[data-paused=true]') || matchMedia('(prefers-reduced-motion: reduce)').matches
      if (still && result.effect!=='reset') {
        result={lines:['Motion is disabled. Resume motion or check your reduced-motion setting to run this experiment.']}
      } else {
        window.dispatchEvent(new CustomEvent('ocean-experiment',{detail:result.effect}))
        if(result.effect!=='reset') input.current.closest('dialog')?.close()
      }
    }
    history.current = [...history.current.slice(-49),command]
    cursor.current = history.current.length
    setEntries(prev => result ? [...prev.slice(-29),{command,...result}] : [])
    setValue('')
    if(input.current.closest('dialog')?.open) input.current.focus()
  }

  function onKey(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Tab' && !event.shiftKey && value.trim()) {
      const options = commands.filter(c => c.startsWith(value.toLowerCase()))
      if (options.length === 1 && options[0] !== value) {
        event.preventDefault()
        setValue(options[0])
      }
    }
    if (!['ArrowUp','ArrowDown'].includes(event.key)) return
    event.preventDefault()
    const size = history.current.length
    if (cursor.current === size) draft.current = value
    cursor.current = Math.min(size,Math.max(0,cursor.current+(event.key === 'ArrowUp' ? -1 : 1)))
    setValue(history.current[cursor.current] ?? draft.current)
  }

  return <div className="console-body">
    <div className="log-label">Dive console · Harshit Singh</div>
    <div className="quick-commands">
      <button type="button" aria-pressed={lab} onClick={()=>setLab(v=>!v)}>{lab?'← Portfolio':'Lab controls →'}</button>
      {(lab?[...Object.keys(experiments),'git log','sudo hire harshit']:['help','intro','projects','skills','achievements','certificates','contact','resume','clear']).map(c =>
        <button key={c} onClick={() => run(c)}>{c}</button>)}
    </div>
    <div ref={log} role="log" aria-label="Command output" tabIndex={0} className="console-log">
      {!entries.length && <p>{lab?'Visual commands close the console. Reopen it and run reset to stop them early.':'Connected. Choose a command or type “help”.'}</p>}
      {entries.map(({command,lines,links},i) => <div key={i}>
        <b>› {command}</b>
        {lines.map((line,j) => <p key={j}>{line}</p>)}
        {links?.map(([label,url]) => <a key={label} href={url}
          target={url.startsWith('https') ? '_blank' : undefined} rel="noreferrer"
          onClick={e => {if (url.startsWith('#')) e.currentTarget.closest('dialog').close()}}>{label} ↗</a>)}
      </div>)}
    </div>
    <form onSubmit={e => {e.preventDefault();run(value)}}>
      <span aria-hidden="true">›</span>
      <input ref={input} aria-label="Terminal command" value={value} maxLength={120} autoComplete="off"
        autoCapitalize="none" spellCheck={false} placeholder="Type a command" onKeyDown={onKey}
        onChange={e => setValue(e.target.value)} />
      <button>Run ↵</button>
    </form>
    <footer>{socials.map(([label,url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label} ↗</a>)}</footer>
  </div>
}
