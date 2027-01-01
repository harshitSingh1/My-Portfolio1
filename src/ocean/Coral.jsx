const hues={
  React:'#78f1ff',JavaScript:'#ffda56',TypeScript:'#6cbeff',Python:'#a7e9b0',
  'Node.js':'#77ef9b',MongoDB:'#6cdeb0',AWS:'#fff1cd',Git:'#ff806c',
  'C++':'#c9d6ed','AI APIs':'#fa91ec',
}
const tips=[[-27,-10],[-16,-23],[0,-30],[17,-21],[28,-6],[11,7],[-12,6]]
function Organism({name,index}) {
  if(name==='React' || name==='AWS') return <>
    <g strokeWidth="1.5">
      {[0,60,120].map(angle=><ellipse key={angle} rx="26" ry="10" transform={'translate(0 -10) rotate('+angle+')'} opacity={name==='React'?1:.3}/>)}
    </g>
    {name==='AWS'?<path fill="currentColor" d="M-23 -3 Q-30 -17 -14 -18 Q0 -39 13 -18 Q31 -20 24 -3Z"/>:<circle cy="-10" r="5" fill="currentColor"/>}
    {[-12,0,12].map(x=><path key={x} d={'M'+x+' 0 q-8 9 0 15 t0 14'} strokeWidth="1.7"/>)}
  </>
  if(['TypeScript','C++','PostgreSQL','Zustand'].includes(name)) return <>
    {[-37,0,37].map(a=><g key={a} transform={'rotate('+a+' 0 23)'}>
      <path d="M0 24 -8 -10 0 -29 8 -10Z" fill="currentColor" fillOpacity=".22"/>
      <path d="M0 24 0 -29 M-8 -10 0 -4 8 -10" strokeWidth="1.2"/>
    </g>)}
  </>
  if(name==='Python') return <>
    <path d="M-18 24 C24 34 38 5 -3 5 S-29 -17 4 -16 Q21 -14 14 -25" strokeWidth="8"/>
    <circle cx="13" cy="-25" r="5" fill="currentColor"/><circle cx="11" cy="-26" r="1" stroke="#042941"/>
  </>
  if(name==='MongoDB' || name==='Tailwind') return <>
    {[-28,0,28].map(a=><path key={a} transform={'rotate('+a+' 0 23)'} fill="currentColor" fillOpacity=".55" d="M0 25 Q-20 3 1 -29 Q14 -8 0 25Z M0 24 0 -14"/>)}
  </>
  if(['AI APIs','ElevenLabs','React Query','REST API'].includes(name)) return <>
    <path d="M0 28 0 -7 M-27 -10 -16 -23 0 -30 17 -21 28 -6 11 7 -12 6Z" strokeWidth="1"/>
    {tips.map(([x,y])=><g key={x}>
      <path d={'M0 -7L'+x+' '+y} strokeWidth="1.3"/>
      <circle cx={x} cy={y} r="3" fill="currentColor"/>
    </g>)}
    <circle cy="-7" r="6" fill="currentColor"/>
  </>
  return <g transform={'scale('+(index%2?-1:1)+' 1)'}>
    <path d="M0 28 Q-5 11 0 -5 L0 -28 M-1 12 Q-24 7 -23 -10 V-16 M-3 1 Q-12 -4 -12 -19 M0 5 Q21 0 20 -14 M0 -10 Q12 -14 12 -24" strokeWidth="5"/>
    <path d="M-23 -5 Q-31 -5 -31 -12 M-12 -10 Q-18 -11 -18 -22 M20 -7 Q30 -8 30 -18 M0 -19 -6 -25" strokeWidth="3"/>
    {name==='Node.js' && <path d="M-23 -16 -12 -19 0 -28 12 -24 20 -14" strokeWidth="1.5"/>}
    {[-23,0,20].map((x,i)=><circle key={x} cx={x} cy={[-16,-28,-14][i]} r="3.3" fill="#f2ffff"/>)}
  </g>
}

export default function Coral({name,index,active,linked,onPick}) {
  return <button type="button" className="coral-skill" aria-pressed={active}
    data-linked={linked} onClick={onPick} style={{'--pigment':hues[name] || 'var(--tint)','--order':index}}>
    <svg viewBox="-42 -40 84 92" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M0 51 Q-5 41 0 23" strokeWidth="3"/>
      <g className="polyp"><Organism name={name} index={index}/></g>
      {active && <g className="hatch" fill="currentColor" stroke="none">
        <path d="M-9 0Q0 -8 8 0Q0 8 -9 0L-15 4V-4Z"/>
        <circle cx="11" cy="-4" r="2"/><circle cx="15" cy="-10" r="1"/>
      </g>}
    </svg>
    <span>{name==='AI APIs'?'AI / ML · APIs':name}</span>
  </button>
}
