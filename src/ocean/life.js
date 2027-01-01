const species=['clown','tang','puffer','baby','rainbow','shrimp','sword','ghost','angler','reef']
export function identify(f,i) {
  f.kind=f.golden?'gold':species[i%species.length]
  if(f.kind==='baby') f.scale*=.58
  if(f.kind==='puffer') f.scale*=1.24
  f.color=({clown:'#ff803b',tang:'#458cff',puffer:'#ffd56d',shrimp:'#ff695c',ghost:'#c9ffff',angler:'#5973ab',sword:'#57bccd'})[f.kind] || f.color
}

export function circle(path) {
  if(path.length<10) return null
  const x=path.map(p=>p.x),y=path.map(p=>p.y)
  const cx=(Math.min(...x)+Math.max(...x))/2,cy=(Math.min(...y)+Math.max(...y))/2
  const r=(Math.max(...x)-Math.min(...x)+Math.max(...y)-Math.min(...y))/4
  if(r<32) return null
  let angle=0,last
  for(const p of path) {
    const radius=Math.hypot(p.x-cx,p.y-cy)
    if(radius<r*.52 || radius>r*1.5) return null
    const a=Math.atan2(p.y-cy,p.x-cx)
    if(last!=null) angle+=Math.atan2(Math.sin(a-last),Math.cos(a-last))
    last=a
  }
  return Math.abs(angle)>5.45?{x:cx,y:cy,r}:null
}

export function oceanLife(school) {
  school.forEach(identify)
  let path=[],pointer,curious,vortex,sonar=0,heart=0,repair=0,dock
  let active=performance.now(),nextHeart=active+45000+Math.random()*40000
  const bubbles=[]
  function input(e) {
    const now=performance.now(),x=e.clientX,y=e.clientY
    active=now
    const target=e.target.closest?.('button,a,summary')
    if(target) {
      const rect=target.getBoundingClientRect()
      curious={x:rect.left-12,y:rect.top+rect.height/2,until:now+1800}
    }
    if(e.type==='click' && target) return false
    const fast=pointer && now-pointer.t<120 && Math.hypot(pointer.x-x,pointer.y-y)>Math.max(26,1.65*(now-pointer.t))
    pointer={x,y,t:now}
    if(fast) for(const f of school) {
      if(Math.hypot(f.x-x,f.y-y)<125) {
        Object.assign(f,{sourceX:x,sourceY:y,fleeUntil:now+650})
        if(f.kind==='puffer') f.puff=now+1550
      }
    }
    if(e.type==='click') {
      const f=school.find(f=>f.alpha>.35 && f.diedAt==null && Math.hypot(f.x-x,f.y-y)<24)
      if(!f) return false
      if(f.kind==='puffer') f.puff=now+1900
      if(f.golden) {heart=now+6200;sonar=now+9000}
      for(let i=0;i<(f.golden?24:7);i++) bubbles.push({x:f.x,y:f.y,i,born:now,gold:f.golden})
      if(bubbles.length>60) bubbles.splice(0,bubbles.length-60)
      return true
    }
    if(!path.length || now-path.at(-1).t>20) {
      path.push(pointer)
      while(path.length>65 || now-path[0].t>1800) path.shift()
      for(let i=0;i<=path.length-10;i++) {
        if(Math.hypot(path[i].x-x,path[i].y-y)>45) continue
        const arc=circle(path.slice(i))
        if(arc) {vortex={...arc,until:now+4600};path=[];break}
      }
    }
    return vortex?.until>now
  }
  function frame(ctx,now,w,h,line,depth) {
    if(now>nextHeart) {heart=now+6600;nextHeart=now+65000+Math.random()*55000}
    if(repair>now) {
      const b=document.querySelector('.subo-position')?.getBoundingClientRect()
      if(b) dock={x:b.left+b.width/2,y:b.bottom+12}
    }
    ctx.save()
    for(let j=bubbles.length-1;j>=0;j--) {
      const b=bubbles[j],t=(now-b.born)/1500
      if(t>1){bubbles.splice(j,1);continue}
      ctx.globalAlpha=1-t
      ctx.strokeStyle=b.gold?'#ffe27b':'#bdffff'
      ctx.beginPath()
      ctx.arc(b.x+Math.sin(b.i*4+t*5)*(10+b.i),b.y-t*(70+b.i*7),2+b.i%5,0,Math.PI*2)
      ctx.stroke()
    }
    ctx.restore()
    const awake=now-active<26000
    const group=school.filter(f=>f.diedAt==null && !(f.hideUntil>now) &&
      (f.kind!=='ghost'||sonar>now) && (f.kind!=='angler'||depth>=.47))
    for(const f of school) {
      f.hidden=!group.includes(f)
      f.goal=null
      if(f.kind==='puffer' && f.fleeUntil>now) f.puff=now+850
      f.sleep=!awake && heart<now && now>sonar
      if(f.kind==='rainbow') f.color='hsl('+Math.round(320*depth+18)+' 90% 68%)'
    }
    group.forEach((f,i)=>{
      const a=i/group.length*Math.PI*2
      const go=(x,y,speed)=>{f.goal={x:Math.max(18,Math.min(w-18,x)),y:Math.max(line+12,Math.min(h-20,y)),speed}}
      if(vortex?.until>now) {
        const r=Math.min(150,vortex.r)*(.55+.4*Math.sin(a+now*.002))
        go(vortex.x+r*Math.cos(a+now*.003),vortex.y+r*Math.sin(a+now*.003),290)
      } else if(heart>now) {
        const r=Math.min(w*.23,(h-line)*.27)
        go(w*.5+r*Math.sin(a)**3,line+(h-line)*.48-r*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16,260)
      } else if(f.sleep) go(f.x+Math.cos(f.angle)*5,f.y+Math.sin(now*.001+f.phase),5)
      else if(f.kind==='baby') {
        const parent=group.find(g=>g.kind==='clown') || group.find(g=>g.scale>f.scale)
        if(parent) go(parent.x-28*Math.cos(parent.angle),parent.y+13,145)
      } else if(f.kind==='shrimp' && repair>now && dock) go(dock.x+Math.sin(now*.018)*10,dock.y,320)
      else if(f.kind==='tang' && curious?.until>now) go(curious.x,curious.y,170)
      else if(f.kind==='clown' && pointer && now-pointer.t<2600) go(pointer.x-16,pointer.y+13,165)
      else if(f.kind==='sword' && (now+f.phase*1000)%22000<3000) go(Math.floor((now+f.phase*1000)/22000)%2 ? w : 0,h*.57,460)
    })
  }
  return {input,frame,scan(){sonar=performance.now()+6500;active=performance.now()},
    repair(){repair=performance.now()+4500},wake(){active=performance.now()}}
}

export function markings(c,f,beat) {
  function line(color,width,...pts) {
    c.strokeStyle=color
    c.lineWidth=width
    c.beginPath()
    for(let i=0;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1])
    c.stroke()
  }
  const pearl='#fff7db'
  if(f.kind==='clown') {
    for(const x of [-6,1,5]) line(pearl,2,x,-3,x-1,0,x,3)
  } else if(f.kind==='tang') {
    line('#102553',2.5,-10,0,-2,-3,5,-2,0,1,-8,0)
    line('#ffda42',3,-15,beat-3,-11,0,-15,beat+3)
  } else if(f.kind==='shrimp') {
    for(let x=-6;x<6;x+=3) line(pearl,1,x,0,x-2,6,x-5,7)
    for(const d of [-1,1]) line(pearl,.75,8,0,15,-6,23,beat*d)
  } else if(f.kind==='sword') line('#b8faff',1.4,9,0,28,-2)
  else if(f.kind==='angler') {
    line('#6bdacb',1,1,-3,3,-11,11,-12,14,-8)
    c.shadowBlur=10
    c.shadowColor=c.fillStyle='#95ffcf'
    c.beginPath();c.arc(14,-8,2.6,0,7);c.fill()
    c.shadowBlur=0
  } else if(f.kind==='puffer') {
    for(let x=-6;x<=5;x+=3) line('#955422',1,x,-3,x-1,-6)
    for(let x=-6;x<=4;x+=3) line('#92521c',1.5,x,2,x+1,2)
  }
}
