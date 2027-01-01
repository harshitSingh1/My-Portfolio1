import { useRef, useState, useEffect, useSyncExternalStore } from 'react'
import { subscribeDepth } from './depth'
import { watch,snapshot,wear,mark,percent,unlocked,skins,secrets,signals,species,persistent } from './ledger'
import poster from '../assets/subo.webp'

function Camera({data}){
  const [name,setName]=useState('')
  const [url,setUrl]=useState('')
  const art=useRef(null)
  function shoot(){
    mark('secrets','photo')
    const c=art.current.getContext('2d')
    const g=c.createLinearGradient(0,0,650,540)
    g.addColorStop(0,'#116579');g.addColorStop(1,'#030f28')
    c.fillStyle=g;c.fillRect(0,0,960,540)
    c.strokeStyle='#88fff7'
    for(let i=0;i<50;i++){
      c.globalAlpha=.12+(i%4)*.08
      c.beginPath();c.arc(960-i*11,(i*71)%540,2+i%12,0,7);c.stroke()
    }
    c.globalAlpha=1
    c.strokeRect(23,23,914,494)
    c.fillStyle='#8fffea';c.font='bold 21px monospace'
    c.fillText('EXPEDITION   /   HARSHIT’S DIGITAL OCEAN',62,85)
    c.font='italic 68px Georgia';c.fillStyle='#fff1ca'
    c.fillText(name.trim()||'Ocean explorer',62,210,470)
    c.font='32px Georgia';c.fillStyle='white'
    c.fillText('I dove to '+data.max.toLocaleString()+' m',62,285)
    c.font='22px monospace'
    c.fillText(data.signals.length+' signals  ·  '+data.species.length+' species',62,342)
    c.fillText('SUBO   /   '+new Date().toLocaleDateString(),62,465)
    const img=document.querySelector('.subo img')
    if(img?.naturalWidth) c.drawImage(img,530,120,380,282)
    setUrl(art.current.toDataURL('image/png'))
  }
  return <div className="dive-camera">
    <label>Postcard name <input maxLength={32} placeholder="Ocean explorer" value={name} onChange={e=>setName(e.target.value)}/></label>
    <button onClick={shoot}>Create postcard</button>
    <canvas hidden={!url} ref={art} width="960" height="540"/>
    {url && <a href={url} download="SUBO-dive.png">Download PNG ↓</a>}
  </div>
}

function Atlantis({data}){
  const [gate,visit]=useState(0)
  return <div className="lost-city">
    <p>Seven signals restored · 4,000 m</p>
    <h2>Atlantis</h2>
    <svg viewBox="0 0 600 200" aria-hidden="true">
      <defs><linearGradient id="sunken-stone" x2="0" y2="1">
        <stop stopColor="#327c8e"/><stop offset="1" stopColor="#041935"/>
      </linearGradient></defs>
      <ellipse cx="300" cy="181" rx="284" ry="16" fill="#70fcff" opacity=".18"/>
      {[66,134,208,300,392,466,534].map((x,i)=><g key={x} transform={'translate('+x+' 178) scale('+(1.35-.23*Math.abs(i-3))+')'} stroke={gate===i?'#ffe190':'#7cf9f7'} fill="url(#sunken-stone)">
        <path d="M-31 0V-73H31V0Z M-38 -73L0 -110L38 -73Z M-42 0H42V6H-42Z"/>
        <path d="M-14 0V-38Q0 -64 14 -38V0Z" fill={gate===i?'#ffce75':'#1b647a'}/>
        <path d="M-23 -4V-67M23 -4V-67M0 -110V-127" strokeWidth="4"/>
        <circle cy="-127" r="4" fill="#ffeaad"/>
      </g>)}
    </svg>
    <div>{signals.map((s,i)=><button key={s} aria-pressed={gate===i} onClick={()=>visit(i)}>{s}</button>)}</div>
    <p>{['The surface gate remembers your first dive.','Behind the glass, two teachers inspired a developer.','A single coral branch grew into a reef of tools.','Six stations trace the journey from networking to software.','Eight buildings hold eight experiments.','The whale guards a star from 10 December.','An empty bottle waits for your next idea.'][gate]}</p>
    <button onClick={()=>mark('secrets','birthday')}>✦ 10 December</button>
    {data.secrets.includes('birthday') && <p className="star-party">✦ Happy birthday, Harshit! ✦</p>}
  </div>
}

export default function Book({page,close}){
  const data=useSyncExternalStore(watch,snapshot)
  const [depth,set]=useState(0)
  const [city,show]=useState(page==='city')
  const ref=useRef(null)
  useEffect(()=>{
    const el=ref.current
    el.showModal()
    const stop=subscribeDepth(({meters})=>set(meters))
    return ()=>{stop();el.close()}
  },[])
  const available=unlocked(data)
  const done=available[6]
  return <dialog ref={ref} aria-label="Diver’s logbook" className="dive-book" onCancel={close}>
    <header><button onClick={()=>show(false)}>Diver’s logbook</button>
      {data.signals.length===7 ? <button onClick={()=>show(true)}>Atlantis</button>:null}
      <button onClick={close} aria-label="Close logbook">✕</button>
    </header>
    {city && data.signals.length===7?<Atlantis data={data}/>:<>
      <div className="voyage"><img src={poster} alt=""/><p>Expedition progress</p><h2>{percent(data)}%</h2>
        <progress max="100" value={percent(data)}/>
        <p>{depth.toLocaleString()} m now · {data.max.toLocaleString()} m deepest</p></div>
      <p>{persistent?'Saved in this browser.':'Browser storage unavailable. Progress lasts for this visit.'}</p>
      <div className="dive-counts">
        {[[data.fed,'Fish fed'],[data.projects.length+'/8','Projects'],[data.species.length+'/10','Species'],[data.keys.length+'/3','Keys'],[data.signals.length+'/7','Signals'],[data.secrets.length+'/14','Secrets']].map(([n,label])=><div key={label}><strong>{n}</strong>{label}</div>)}
      </div>
      <details><summary>Sonar route & species</summary>
        <p>Visit a zone and scan it from SUBO’s guide.</p>
        {signals.map(s=><a className="dive-zone" key={s} href={'#'+s} onClick={close}>{data.signals.includes(s)?'✓':'○'} {s}</a>)}
        <p>{Object.entries(species).map(([id,label])=>(data.species.includes(id)?'✓ ':'○ ')+label).join(' · ')}</p>
      </details>
      <details open><summary>SUBO skins</summary>
        <div className="paint-shop">{skins.map(([id,label,goal,color],i)=><button key={id} disabled={!available[i]} onClick={()=>wear(id)} aria-pressed={data.skin===id}>
          <i style={{background:'#'+color.toString(16).padStart(6,'0')}}/>{label}<small>{data.skin===id?'Equipped':available[i]?'Equip':goal}</small>
        </button>)}</div>
      </details>
      <details><summary>Secrets & clues</summary>
        <p>Use the six buttons below for the classic game code on touchscreens.</p>
        {Object.entries(secrets).map(([id,[name,hint]])=><p key={id}>{data.secrets.includes(id)?'✓ '+name:'○ '+hint}</p>)}
        <div className="code-pad">{['↑','↓','←','→','B','A'].map(k=><button key={k} onClick={()=>window.dispatchEvent(new CustomEvent('dive-code',{detail:k}))}>{k}</button>)}</div>
      </details>
      <details><summary>Underwater camera</summary><Camera data={data}/></details>
    </>}
    {done && <div className="final-log"><h2>One last discovery</h2>
      <p>You’ve reached the deepest part of my ocean.</p><p>But there’s still so much I haven’t explored.</p><p>Maybe we could build the next discovery together.</p>
      <a href="#contact" onClick={close}>Let’s build something ↗</a></div>}
  </dialog>
}
