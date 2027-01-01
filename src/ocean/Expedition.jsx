import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { subscribeDepth } from './depth'
import { snapshot,watch,mark,save,recordDepth,secrets,keys } from './ledger'
import './secrets.css'

const Book=lazy(()=>import('./Book'))
const pattern='↑↑↓↓←→←→BA'
const controls={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',a:'A',b:'B'}

export default function Expedition(){
  const [page,open]=useState('')
  const [notice,tell]=useState('')
  const [mode,display]=useState('')
  const [loaded,ready]=useState(false)
  const [pop,popped]=useState(false)
  const collected=useSyncExternalStore(watch,()=>snapshot().keys)
  const layer=useRef(null)
  useEffect(()=>{
    let toast,effect,idle,code='',seen=false
    const controller=new AbortController()
    const listen=(type,fn)=>window.addEventListener(type,fn,{signal:controller.signal})
    function flash(id,ms=6500) {
      clearTimeout(effect)
      display(id)
      effect=setTimeout(()=>display(''),ms)
    }
    function wake(){
      clearTimeout(idle)
      if(document.hidden || document.querySelector('dialog[open]')) return
      idle=setTimeout(()=>{
        if(document.querySelector('dialog[open], [data-paused=true]') || document.hidden) return
        mark('secrets','whale')
        window.dispatchEvent(new CustomEvent('ocean-experiment',{detail:'whale'}))
      },20000)
    }
    function enter(key) {
      code=(code+key).slice(-pattern.length)
      if(code===pattern){
        mark('secrets','wire')
        open('')
        flash('wire',14000)
      }
    }
    listen('keydown',e=>{
      if(e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('input,textarea,select,[contenteditable=true]')) return
      enter(controls[e.key] || e.key.toUpperCase())
    })
    listen('dive-code',e=>enter(e.detail))
    listen('dive-book',e=>open(e.detail))
    listen('dive-key',()=>{
      clearTimeout(toast)
      tell(snapshot().keys.length===3?'Treasure chest · Copper skin unlocked':snapshot().keys.length+' of 3 keys')
      toast=setTimeout(()=>tell(''),3000)
    })
    listen('dive-unlock',e=>{
      const id=e.detail
      tell(secrets[id][0])
      clearTimeout(toast)
      toast=setTimeout(()=>tell(''),3400)
      if(id==='atlantis') open('city')
      if(['chest','birthday','gold'].includes(id)) flash(id)
    })
    listen('dive-show',e=>{mark('secrets',e.detail);flash(e.detail)})
    listen('ocean-experiment',e=>{
      const id=e.detail
      if(id==='lights off') {mark('secrets','blackout');flash('blackout',12000)}
      if(id==='gravity 0') mark('secrets','gravity')
      if(id==='reset') flash('',0)
    })
    listen('pagehide',save)
    for(const event of ['pointermove','pointerdown','keydown','scroll']) listen(event,wake)
    document.addEventListener('visibilitychange',wake,{signal:controller.signal})
    const stop=subscribeDepth(({meters})=>{
      recordDepth(meters)
      if(!seen && document.getElementById('achievements')) {seen=true;ready(true)}
    })
    const date=new Date()
    if(date.getDate()===10 && date.getMonth()===11) {mark('secrets','birthday');flash('birthday')}
    wake()
    return ()=>{controller.abort();stop();clearTimeout(idle);clearTimeout(toast);clearTimeout(effect);save()}
  },[])
  useEffect(()=>{
    if(mode!=='blackout') return
    const node=layer.current
    function aim(e){
      const sub=document.querySelector('.subo-position')?.getBoundingClientRect()
      if(!sub) return
      const x=sub.left+sub.width/2,y=sub.top+sub.height/2
      const a=Math.atan2((e.clientY??innerHeight/2)-y,(e.clientX??innerWidth/2)-x)
      node.style.setProperty('--sx',x+'px')
      node.style.setProperty('--sy',y+'px')
      node.style.setProperty('--angle',(a+Math.PI/2-.32)+'rad')
    }
    aim({})
    window.addEventListener('pointermove',aim)
    window.addEventListener('scroll',aim)
    return ()=>{window.removeEventListener('pointermove',aim);window.removeEventListener('scroll',aim)}
  },[mode])
  function close(){
    open('')
    requestAnimationFrame(()=>document.querySelector('.subo')?.focus({preventScroll:true}))
  }
  return <>
    {loaded && keys.map(id=>!collected.includes(id) && createPortal(
      <button className="dive-key" aria-label={'Collect '+id+' key'} onClick={()=>{mark('keys',id);window.dispatchEvent(new Event('dive-key'))}}><svg width="26" height="26" viewBox="0 0 30 30" stroke="currentColor" fill="none" strokeWidth="3"><circle cx="9" cy="9" r="6"/><path d="M13 13L26 26M19 19L24 14M23 23L28 18"/></svg></button>,
      document.getElementById(id),id))}
    {loaded && createPortal(<button className="ink-arm" aria-label="Touch the mysterious tentacle" onClick={()=>{mark('secrets','kraken');display('');window.dispatchEvent(new CustomEvent('dive-show',{detail:'kraken'}))}}>〰</button>,document.getElementById('achievements'))}
    {loaded && !pop && createPortal(<button className="dive-pop" aria-label="Pop a bubble" onClick={()=>{popped(true);mark('secrets','pop');window.dispatchEvent(new CustomEvent('dive-show',{detail:'pop'}))}}/>,document.getElementById('skills'))}
    {mode && <div ref={layer} aria-hidden="true" className={'ocean-secret secret-'+mode}>
      {mode==='kraken' && [0,1].map(i=><svg key={i} viewBox="0 0 180 600">
        <path d="M4 630Q185 406 65 302T80 92Q161 18 114 4Q190 14 101 109T108 270Q250 395 120 610Z" fill="#653795" stroke="#e791ff" strokeWidth="3"/>
        {Array.from({length:16},(_,j)=><circle key={j} cx={92+52*Math.sin(j*.38)} cy={565-j*24} r={10-j*.38} fill="#ed9cd6"/>)}
      </svg>)}
      {['gold','chest','birthday','pop'].includes(mode) && Array.from({length:28},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:(i%8)*.12+'s'}}>{mode==='pop'?'◯':'✦'}</i>)}
      {mode==='chest' && <b>✦ Treasure chest unlocked ✦</b>}
      {mode==='birthday' && <b>Happy birthday, Harshit!</b>}
    </div>}
    <div role="status" className="dive-toast">{notice}</div>
    {page && <Suspense fallback={null}><Book page={page} close={close}/></Suspense>}
  </>
}
