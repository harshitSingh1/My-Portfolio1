import { districts } from '../data/districts'

function Facade({name}) {
  switch(name) {
    case 'shikshasathi':return <>
      <path d="M31 93V54H129V93M22 54L80 19L138 54Z" />
      <path className="lit" d="M42 50L80 27L118 50Z"/>
      <path d="M66 39L80 43L94 39V48L80 52L66 48Z"/>
      {[36,53,101,118].map(x=><rect key={x} x={x} y="58" width="7" height="33"/>)}
      <path className="lit" d="M69 93V75a11 11 0 0 1 22 0V93Z"/>
      <path d="M26 94H134L142 101H18Z"/>
    </>
    case 'eligibleiq':return <>
      <path d="M56 96L76 41H84L104 96ZM67 68L97 88H62L93 68Z"/>
      <ellipse cx="80" cy="38" rx="44" ry="27"/>
      {[10,20,30].map(r=><ellipse key={r} cx="80" cy="38" rx={r} ry={r*.62} fill="none"/>)}
      <path className="sweep lit" d="M80 38L113 27L117 36Z"/>
      <circle className="lit" cx="63" cy="44" r="3"/>
      <rect x="41" y="90" width="78" height="9" rx="4"/>
    </>
    case 'zustudy':return <>
      <path d="M29 84V55A51 38 0 0 1 131 55V84Z"/>
      <path d="M80 17Q34 55 80 84Q126 55 80 17ZM28 54H132" fill="none"/>
      {[48,68,88].map(y=><g key={y}><rect x="20" y={y} width="120" height="10" rx="5"/>
        {Array.from({length:12},(_,i)=><path key={i} className="lit" d={'M'+(33+i*8)+' '+(y+2)+'v6'} strokeWidth="3"/>)}</g>)}
      <circle className="lit" cx="80" cy="17" r="4"/>
    </>
    case 'spendsense':return <>
      <rect x="21" y="26" width="118" height="70" rx="10"/>
      <rect x="28" y="33" width="104" height="56" rx="6"/>
      <circle cx="80" cy="61" r="32"/><circle className="lit" cx="80" cy="61" r="24"/>
      {[0,60,120].map(a=><path key={a} d="M62 61H98" stroke="#08263c" strokeWidth="5" transform={'rotate('+a+' 80 61)'}/>)}
      <circle cx="80" cy="61" r="8"/><path d="M39 45V57M39 67V79M121 45V57M121 67V79" strokeWidth="6"/>
    </>
    case 'first30ai':return <>
      <path d="M18 93V55H142V93Z"/><path d="M49 94V30H111V94Z"/>
      <path d="M56 30Q58 10 80 10Q102 10 104 30Z"/>
      <path className="lit" d="M74 36H86V47H98V59H86V70H74V59H62V47H74Z"/>
      <path d="M65 94V78H95V94M80 78V94"/>
      <path className="lit" d="M25 64H42V77H25ZM118 64H135V77H118Z"/>
    </>
    case 'puzzlelogichub':return <>
      {[0,1,2,3].map(i=><rect key={i} x={18+i*13} y={83-i*14} width={124-i*26} height="14"/>)}
      <path d="M62 41V20H98V41Z"/><path className="lit" d="M80 7L96 22L80 37L64 22Z"/>
      <path d="M65 97V58H95V97Z"/><path d="M72 96V66H87V82H79" strokeWidth="3" fill="none"/>
    </>
    case 'civiclens':return <>
      <path d="M50 96L65 44H95L110 96ZM80 26V6"/>
      <circle className="lit" cx="80" cy="8" r="4"/>
      <path d="M29 29L52 18H108L131 29L114 54H46Z"/>
      <path className="lit" d="M38 32H122L113 46H47Z"/>
      <circle cx="80" cy="39" r="16"/><circle className="lit" cx="80" cy="39" r="9"/>
      <path d="M75 64H85M72 74H88M69 84H91" strokeWidth="4"/>
    </>
    default:return <>
      <path d="M30 83L14 53L34 28L48 32M130 83L146 53L126 28L112 32" fill="none" strokeWidth="6"/>
      {[14,146].map(x=><circle key={x} cx={x} cy="53" r="7"/>)}
      <rect x="42" y="21" width="76" height="58" rx="13"/>
      <path className="lit" d="M67 37L54 48L67 58M93 37L106 48L93 58M84 33L76 62" fill="none" strokeWidth="5"/>
      <rect x="26" y="79" width="108" height="17" rx="5"/>
      <path d="M40 87H72M102 87H118" strokeWidth="4"/>
    </>
  }
}

export default function Building({item}) {
  return <svg className="city-building" viewBox="0 0 160 116" aria-hidden="true">
    <ellipse cx="80" cy="101" rx="75" ry="11" fill="#02121f" stroke="currentColor" opacity=".7"/>
    <g fill="#09283e" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      <Facade name={item.image}/>
      <path d="M20 97Q8 82 17 74M16 89L7 83M136 100Q149 81 141 76M143 88L153 82" fill="none" strokeWidth="3"/>
    </g>
    <g className="city-plume" fill="none" stroke="currentColor">
      {[0,1,2,3,4,5].map(i=><circle key={i} cx={i%2?137+i:19-i} cy={75-i*9} r={1+i%3} style={{animationDelay:i*.17+'s'}}/>)}
    </g>
    <title>{districts[item.image][0]}</title>
  </svg>
}
