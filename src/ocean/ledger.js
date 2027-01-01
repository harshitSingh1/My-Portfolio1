export const species={clown:'Clownfish',tang:'Blue tang',puffer:'Pufferfish',angler:'Anglerfish',gold:'Golden fish',baby:'Baby fish',sword:'Swordfish',shrimp:'Cleaner shrimp',ghost:'Glass fish',rainbow:'Rainbow fish'}
export const signals=['home','about','skills','experience','projects','achievements','contact']
export const sites=['shikshasathi','eligibleiq','zustudy','spendsense','first30ai','puzzlelogichub','civiclens','codementor']
export const keys=['about','skills','experience']
export const secrets={
  kraken:['The Kraken','Touch the tentacle in the memory garden.'],
  wire:['Developer mode','Try the Konami code outside a text field.'],
  gold:['Golden companion','Feed the school eight times.'],
  atlantis:['Atlantis','Scan all seven zones.'],
  blackout:['Blackout','Ask the terminal for lights off.'],
  whale:['Whale encounter','Stay still for 20 seconds.'],
  dj:['Ocean DJ','Tap SUBO’s antenna four times.'],
  pop:['Bubble wrap','Pop a loose bubble near the reef.'],
  fishing:['Fishing mode','Hold your pointer near a fish for two seconds.'],
  birthday:['Birthday dive','Visit on 10 December or find the birthday star in Atlantis.'],
  rebel:['SUBO rebellion','Throw docked SUBO three times in 15 seconds.'],
  chest:['Treasure chest','Collect three keys in the lab, reef and twilight zone.'],
  gravity:['Gravity malfunction','Try gravity 0 in the terminal.'],
  photo:['Ocean selfie','Create a dive postcard in this logbook.'],
}
export const skins=[
  ['yellow','Sunray','First dive',0xffae16],
  ['pink','Coral pink','25 feedings',0xff6495],
  ['cyber','Cyberpunk','All eight projects',0xad63ff],
  ['glass','Glass','All ten species',0x98f4ff],
  ['deep','Deep research','Reach 4,000 m',0x3066b5],
  ['treasure','Sunken copper','Three keys',0xcf713a],
  ['gold','Golden','All secrets',0xffd447],
]
export const catalog={signals,projects:sites,species:Object.keys(species),keys,secrets:Object.keys(secrets)}
export function unlocked(s) {
  return [true,s.fed>=25,s.projects.length===sites.length,s.species.length===catalog.species.length,s.max>=4000,s.keys.length===keys.length,s.secrets.length===catalog.secrets.length]
}
export function restore(raw={}) {
  const s={fed:Math.max(0,Math.floor(Number(raw?.fed)||0)),max:Math.max(0,Math.min(4000,Number(raw?.max)||0))}
  for(const [kind,items] of Object.entries(catalog)) s[kind]=items.filter(x=>Array.isArray(raw?.[kind]) && raw[kind].includes(x))
  s.skin=skins.find(([id],i)=>id===raw?.skin && unlocked(s)[i])?.[0] || 'yellow'
  return s
}
export function percent(s) {
  const totals=Object.keys(catalog)
  const done=totals.reduce((n,k)=>n+s[k].length,0)+Math.min(25,s.fed)+(s.max>=4000?1:0)
  return Math.floor(100*done/(26+totals.reduce((n,k)=>n+catalog[k].length,0)))
}
const storageKey='harshit.ocean.v1'
let data=restore(),timer
export let persistent=true
try {if(typeof window!=='undefined') data=restore(JSON.parse(localStorage.getItem(storageKey)))} catch {persistent=false}
const watchers=new Set()
export function watch(fn){watchers.add(fn);return ()=>watchers.delete(fn)}
export const snapshot=()=>data
export function save(){
  clearTimeout(timer)
  timer=null
  try {localStorage.setItem(storageKey,JSON.stringify(data))} catch {persistent=false}
}
function publish(next,later=false) {
  data=next
  if(!later) save()
  else if(!timer) timer=setTimeout(save,800)
  watchers.forEach(fn=>fn())
}
export function mark(kind,item){
  if(!catalog[kind]?.includes(item) || data[kind].includes(item)) return false
  publish({...data,[kind]:[...data[kind],item]})
  if(kind==='secrets') window.dispatchEvent(new CustomEvent('dive-unlock',{detail:item}))
  if(kind==='keys' && data.keys.length===3) mark('secrets','chest')
  if(kind==='signals' && data.signals.length===7) mark('secrets','atlantis')
  return true
}
export function recordDepth(meters){
  if(meters>data.max) publish({...data,max:meters},meters<4000)
}
export function meal(){
  publish({...data,fed:data.fed+1},true)
  if(data.fed>=8) mark('secrets','gold')
}
export function wear(id){
  if(skins.some(([name],i)=>id===name && unlocked(data)[i])) publish({...data,skin:id})
}
