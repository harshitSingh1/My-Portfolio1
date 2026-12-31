import { useEffect, useRef, useState } from 'react'
import Clownfish from './seaCreatures/Clownfish'
import Turtle from './seaCreatures/Turtle'
import Squid from './seaCreatures/Squid'
import Lanternfish from './seaCreatures/Lanternfish'
import DeepSeaShrimp from './seaCreatures/DeepSeaShrimp'
import Anglerfish from './seaCreatures/Anglerfish'
import Octopus from './seaCreatures/Octopus'
import './marine.css'

// Species, vertical lane, width, crossing time, starting position, direction.
const routes = {
  about: [[Turtle,75,132,39,0.22,-1],[Clownfish,23,78,24,0.71,1]],
  skills: [[Clownfish,46,88,24,0.19,1],[Clownfish,56,58,24,0.12,1],[DeepSeaShrimp,70,75,35,0.26,-1]],
  experience: [[Squid,55,76,35,0.18,1],[Lanternfish,84,103,23,0.3,-1]],
  projects: [[Anglerfish,71,104,31,0.19,1],[Lanternfish,77,74,19,0.16,-1]],
  achievements: [[Lanternfish,19,72,28,0.17,-1],[DeepSeaShrimp,46,68,41,0.12,1]],
  contact: [[Octopus,54,116,42,0.094,1],[Clownfish,49,118,40,0.09,-1],[Anglerfish,90,86,26,0.38,1]],
}
export default function MarineLife({zone}) {
  const ref = useRef(null)
  const [active,setActive] = useState(false)
  useEffect(()=>{
    if (!window.IntersectionObserver) {setActive(true);return}
    const io = new IntersectionObserver(([entry])=>setActive(entry.isIntersecting))
    io.observe(ref.current)
    return ()=>io.disconnect()
  },[])
  return <div ref={ref} className="marine-life" data-active={active} aria-hidden="true">
    {routes[zone]?.map(([Animal,y,w,d,start,dir],i)=>
      <div key={i} className="swimmer" style={{top:y+'%', '--size':w+'px','--period':d+'s',
        '--offset':-start*d+'s','--facing':dir*(Animal===Turtle?-1:1),animationDirection:dir<0?'reverse':'normal'}}>
        <Animal className="swimmer-body" animationClass=""/>
      </div>)}
  </div>
}
