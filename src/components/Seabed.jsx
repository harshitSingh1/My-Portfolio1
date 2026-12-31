import { useEffect, useState } from 'react'
const art = import.meta.glob('../generated/*.webp',{eager:true,import:'default'})
const reef = [
  ['rock-plant4',-3,18,0],['rock-plant1',9,14,0],['octopus',25,9,1],
  ['rock-plant5',36,20,0],['plant2',57,7,0],['plant2',63,7,0],
  ['plants3',75,10,0],['treasure',86,6,0],['rock-plant4',90,14,0],
  ['crab1',14,5,4],['starfish1',51,5,2],['fish1',63,6,6],
]
export default function Seabed(){
  const [still,setStill]=useState(true)
  useEffect(()=>{
    const root=document.querySelector('[data-paused]')
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>setStill(media.matches || root?.dataset.paused==='true')
    const observer=new MutationObserver(sync)
    if(root) observer.observe(root,{attributes:true,attributeFilter:['data-paused']})
    media.addEventListener('change',sync)
    sync()
    return ()=>{observer.disconnect();media.removeEventListener('change',sync)}
  },[])
  return <div className="seabed" aria-hidden="true">
    {reef.map(([name,x,w,y],i)=>{
      const base='../generated/'+name
      return <img key={i} alt="" loading="lazy" decoding="async"
        src={(still && art[base+'-still.webp']) || art[base+'.webp']}
        style={{left:x+'%',width:w+'%',bottom:y+'vw',animationDelay:-i*.67+'s'}}/>
    })}
  </div>
}
