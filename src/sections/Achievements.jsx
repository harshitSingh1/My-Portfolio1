import { useState } from 'react'
import { discover } from '../ocean/ascent'
import { Crystal, Trail, Whale } from '../ocean/Garden'
import '../ocean/deep.css'
import { GraduationCap, Trophy, Code2, BadgeCheck, ArrowRight, ArrowLeft } from 'lucide-react'
import { certificates } from '../data/commands'
import manta from '../assets/manta.svg?inline'
import jelly from '../assets/jelly.svg?inline'
import nautilus from '../assets/nautilus.svg?inline'
import '../ocean/abyss.css'

const groups = [
  {art:jelly, label:'Hackathon wins', value:'9', icon:Trophy, tint:'#69f4e3', title:'Hackathon highlights', items:[
    ['First30.ai', 'StartupMed 2026 · Mahanc Venture Launch Award and Best Project Built with ElevenLabs (Scale Tier).'],
    ['CodeMentor', 'Next Byte Hacks 2026 · Winner for a coding coach that offers hints without giving away the solution.'],
    ['BreakBuddy', 'Learn2Build 2024 · Hackathon winner.'],
  ]},
  {art:manta, label:'Problems solved', value:'1,000+', icon:Code2, tint:'#ffda85', title:'Coding & open source', items:[
    ['LeetCode & CodeChef', '1,000+ problems solved and a 1,600+ rating. Five stars in C++ on HackerRank.'],
    ['DevTrack', 'Redesigned responsive Next.js components. All 5,291 Vitest tests passed alongside TypeScript and ESLint checks.'],
    ['TCS iON NQT-IT', '600/600 in programming and 600/600 in reasoning · September 2026.'],
  ]},
  {art:nautilus, label:'Credentials', value:String(certificates.length), icon:BadgeCheck, tint:'#cbaaff',
    title:'Certifications & simulations', items:certificates.map(item => {
      const [name, ...details] = item.split(' · ')
      return [name, details.join(' · ')]
    })},
  {label:'CGPA',value:'9.34',icon:GraduationCap,tint:'#9fbfff',title:'Academic milestones',items:[
    ['Bennett University','B.Tech in Computer Science and Engineering · Cybersecurity · 9.34 CGPA · 2025.'],
    ['Class XII','Vidyagyan Leadership Academy · CBSE · 96.4% · 2021.'],
    ['Class X','Vidyagyan Leadership Academy · CBSE · 94.8% · 2019.'],
  ]},
]

export default function Achievements({id}) {
  const [garden,setGarden]=useState({index:0,mask:1,pulse:0,whale:false})
  const {index,mask,pulse,whale}=garden
  const select=i=>setGarden(prev=>discover(prev,i,groups.length))
  const group = groups[index]
  const step = delta => select((index + delta + groups.length) % groups.length)
  return <section id={id} tabIndex={-1} className="glow memory" aria-labelledby="glow-title" style={{'--tint':group.tint}}>
    <Trail/>
    <p className="log-label">05 / Bioluminescence · 2,500 m</p>
    <h2 id="glow-title">My <em>achievements.</em></h2>
    <p className="discoveries" role="status">{whale?'All four memories found · A luminous whale has arrived.':mask.toString(2).replaceAll('0','').length+' / 4 discovered · Explore all four to meet a rare visitor.'}</p>
    {whale && <Whale/>}
    <div className="medals" role="group" aria-label="Achievement categories">
      {groups.map(({art, label, value, icon:Icon, tint},i) =>
        <button key={label} style={{'--tint':tint,'--order':i}} aria-pressed={index===i}
          data-found={Boolean(mask & (1<<i))} aria-controls="glow-record" onClick={() => select(i)}>
          <span className="specimen" aria-hidden="true">
            {art?<img src={art} alt="" width="240" height="180" decoding="async"/>:<Crystal/>}
            {i===2 && <i className="memory-pearl"/>}
            {pulse>0 && <i className="echo-wave" key={pulse} style={{animationDelay:Math.abs(index-i)*115+'ms'}}/>}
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
