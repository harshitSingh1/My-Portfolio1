import { useState } from 'react'
import { Trophy, Code2, BadgeCheck, ArrowRight, ArrowLeft } from 'lucide-react'
import MarineLife from '../components'
import { certificates } from '../data/commands'
import small from '../assets/glow840.webp'
import large from '../assets/glow1672.webp'
import '../ocean/abyss.css'

const groups = [
  {label:'Hackathon wins', value:'9', icon:Trophy, tint:'#ffda85', title:'Hackathon highlights', items:[
    ['First30.ai', 'StartupMed 2026 · Mahanc Venture Launch Award and Best Project Built with ElevenLabs (Scale Tier).'],
    ['CodeMentor', 'Next Byte Hacks 2026 · Winner for a coding coach that offers hints without giving away the solution.'],
    ['BreakBuddy', 'Learn2Build 2024 · Hackathon winner.'],
  ]},
  {label:'Problems solved', value:'1,000+', icon:Code2, tint:'#69f4e3', title:'Coding & open source', items:[
    ['LeetCode & CodeChef', '1,000+ problems solved and a 1,600+ rating. Five stars in C++ on HackerRank.'],
    ['DevTrack', 'Redesigned responsive Next.js components. All 5,291 Vitest tests passed alongside TypeScript and ESLint checks.'],
    ['TCS iON NQT-IT', '600/600 in programming and 600/600 in reasoning · September 2026.'],
  ]},
  {label:'Credentials', value:String(certificates.length), icon:BadgeCheck, tint:'#cbaaff',
    title:'Certifications & simulations', items:certificates.map(item => {
      const [name, ...details] = item.split(' · ')
      return [name, details.join(' · ')]
    })},
]

export default function Achievements({id}) {
  const [index, select] = useState(0)
  const group = groups[index]
  const step = delta => select(i => (i + delta + groups.length) % groups.length)
  return <section id={id} tabIndex={-1} className="glow" aria-labelledby="glow-title" style={{'--tint':group.tint}}>
    <MarineLife zone={id}/>
    <p className="log-label">05 / Bioluminescence · 2,500 m</p>
    <h2 id="glow-title">My <em>achievements.</em></h2>
    <div className="medals" role="group" aria-label="Achievement categories">
      {groups.map(({label, value, icon:Icon, tint},i) =>
        <button key={label} style={{'--tint':tint,'--order':i}} aria-pressed={index===i}
          aria-controls="glow-record" onClick={() => select(i)}>
          <span className="specimen" aria-hidden="true">
            <img src={small} srcSet={small+' 840w, '+large+' 1672w'} sizes="(max-width: 880px) 95vw, 850px"
              loading="lazy" decoding="async" alt="" style={{left:(-100*i)+'%'}}/>
          </span>
          <span className="medal"><Icon aria-hidden="true" strokeWidth={1.6}/></span>
          <strong>{value}</strong><span className="award-label">{label}</span>
        </button>)}
    </div>
    <div className="award-log">
      <div className="award-heading">
        <button aria-label="Previous achievement category" onClick={()=>step(-1)}><ArrowLeft/></button>
        <h3>{group.title}</h3>
        <button aria-label="Next achievement category" onClick={()=>step(1)}><ArrowRight/></button>
      </div>
      <div id="glow-record" aria-live="polite" aria-atomic="true">
        <ul key={index}>{group.items.map(([name,description],i)=>
          <li key={name} style={{'--order':i}}><strong>{name}</strong><span>{description}</span></li>)}</ul>
      </div>
    </div>
  </section>
}
