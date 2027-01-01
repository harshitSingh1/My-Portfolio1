import { useState, useEffect } from 'react'
import { question, score, spending, reports } from '../data/districts'

function Arithmetic(){
  const [game,setGame]=useState(null)
  const [result,setResult]=useState('')
  const [timed,setTimed]=useState(true)
  const [left,setLeft]=useState(5)
  useEffect(()=>{
    if(!game || result || !timed) return
    const timer=setInterval(()=>{
      const now=performance.now()
      setLeft(Math.max(0,Math.ceil((game.end-now)/1000)))
      if(now>=game.end) setResult(score(game,null,now))
    },80)
    return ()=>clearInterval(timer)
  },[game,result,timed])
  function start(){
    setGame({...question(),end:timed?performance.now()+5000:Infinity})
    setLeft(5)
    setResult('')
  }
  return <>
    <p>Can you solve a multiplication in five seconds?</p>
    {game && !result?<><strong>{game.a} × {game.b} = ? {timed && ' · '+left+'s'}</strong>
      <div>{game.choices.map(n=><button key={n} onClick={()=>setResult(score(game,n,performance.now()))}>{n}</button>)}</div></>:
      <><label><input type="checkbox" checked={timed} onChange={e=>setTimed(e.target.checked)}/> Five-second timer</label>
        <button onClick={start}>{game?'Try again':'Start challenge'}</button></>}
    <output>{result}</output>
  </>
}

function Quiz({debug=false}) {
  const [choice,setChoice]=useState(null)
  const [hint,setHint]=useState(false)
  const answers=debug?['i <= nums.length','i < nums.length','i < 1']:['42','54','48']
  const correct=debug?1:2
  return <>
    {debug?<><p>Which loop condition visits every element exactly once?</p>
      <pre>{'const nums = [4, 8, 12]\nfor (let i = 0; '+(choice===null?'???':answers[choice])+'; i++) {\n  console.log(nums[i])\n}'}</pre></>:
      <p>Complete the sequence &nbsp; 3 → 6 → 12 → 24 → ?</p>}
    <div>{answers.map((a,i)=><button key={a} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{a}</button>)}</div>
    <button onClick={()=>setHint(!hint)}>{hint?'Hide hint':'Show hint'}</button>
    {hint && <p>{debug?'The last index is one less than the array length.':'Divide each number by the one before it.'}</p>}
    <output>{choice===null?'':choice===correct?(debug?'Fixed! The loop visits indices 0, 1 and 2.':'Correct. Each step doubles the previous value.'):(debug?(choice===0?'One step too far. Index 3 is undefined.':'This stops after the first element.'):'Try again. Look for a constant ratio.')}</output>
  </>
}

function Wallet(){
  const [values,set]=useState([2800,1600,900])
  const {total,shares}=spending(...values)
  return <><p>Adjust a sample monthly budget.</p>
    <div className="spend-bar" aria-hidden="true">{shares.map((share,i)=><i key={i} style={{width:share+'%'}}/>)}</div>
    {['Food','Travel','Books'].map((name,i)=><label className="budget-line" key={name}>{name}
      <input type="range" min="0" max="5000" step="100" value={values[i]} onChange={e=>set(values.map((v,j)=>j===i?Number(e.target.value):v))}/>
      ₹{values[i]} · {Math.round(shares[i])}%</label>)}
    <output>Total ₹{total.toLocaleString('en-IN')}</output></>
}

function MapDemo(){
  const [pin,setPin]=useState(0)
  const [issue,street,status]=reports[pin]
  return <><p>Explore three reports on a fictional ward map.</p>
    <div className="ward">{reports.map(([label,,,x,y],i)=>
      <button key={label} style={{left:x+'%',top:y+'%'}} aria-label={label} aria-pressed={i===pin} onClick={()=>setPin(i)}>{i+1}</button>)}</div>
    <output>{issue} · {street} · {status}</output></>
}

function Lesson(){
  const [lang,set]=useState(0)
  const [quiz,toggle]=useState(false)
  const copy=[
    ['English','Sunlight warms surface water. It turns into water vapour and rises.','What makes water evaporate?','Heat from the sun.'],
    ['हिन्दी','सूरज की गर्मी से पानी भाप बनकर ऊपर उठता है।','पानी भाप कैसे बनता है?','सूरज की गर्मी से।'],
  ][lang]
  return <><p>Sample lesson · The water cycle</p>
    {['English','हिन्दी'].map((name,i)=><button key={name} aria-pressed={i===lang} onClick={()=>set(i)}>{name}</button>)}
    <div lang={lang?'hi':'en'}><p>{copy[1]}</p><strong>{copy[2]}</strong>
      <button onClick={()=>toggle(!quiz)}>{quiz?(lang?'छिपाएँ':'Hide answer'):(lang?'उत्तर देखें':'Reveal answer')}</button>
      <output>{quiz?copy[3]:''}</output></div></>
}

function Radar(){
  const [year,setYear]=useState(2025)
  const [skill,setSkill]=useState(true)
  return <><p>Sample role · React developer, 2025–26 graduates</p>
    <label>Graduation year <select value={year} onChange={e=>setYear(Number(e.target.value))}>
      {[2024,2025,2026,2027].map(y=><option key={y}>{y}</option>)}</select></label>
    <label><input type="checkbox" checked={skill} onChange={e=>setSkill(e.target.checked)}/> I know React</label>
    <output>{year<2025 || year>2026?'Outside this role’s graduation years.':!skill?'Missing skill · React':'Eligible for this sample role.'}</output></>
}

function Rescue(){
  const [notice,setNotice]=useState(false)
  const [step,set]=useState(0)
  const lines=['Training channel connected.','Signal received at the research station.','Rescue vessel dispatched.','Simulation complete.']
  return <><p>Voice interface simulation · No emergency service is contacted.</p>
    <output>0{step+1} / 04 · {lines[step]}</output>
    <button onClick={()=>set((step+1)%4)}>{step===3?'Restart':'Next prompt'}</button>
    {typeof window!=='undefined' && 'speechSynthesis' in window && <button onClick={()=>{
      const speech=new SpeechSynthesisUtterance(lines[step])
      speech.lang='en-IN'
      const voice=window.speechSynthesis.getVoices().find(v=>v.localService && v.lang.startsWith('en'))
      if(voice){speech.voice=voice;window.speechSynthesis.speak(speech)}
      else setNotice(true)
    }}>Read aloud</button>}
    {notice && <p>No local English voice is available. Use the text prompts above.</p>}</>
}

const demos={shikshasathi:Lesson,eligibleiq:Radar,zustudy:Arithmetic,spendsense:Wallet,first30ai:Rescue,puzzlelogichub:Quiz,civiclens:MapDemo,codementor:Quiz}
export default function Demo({name}) {
  const Sample=demos[name]
  return <div className="city-demo"><Sample debug={name==='codementor'}/></div>
}
