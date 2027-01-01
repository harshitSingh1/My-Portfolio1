export function lightAt(hour) {
  if(hour<5 || hour>=19) return 'night'
  if(hour<8) return 'dawn'
  return hour<16?'day':'sunset'
}
const tint={night:'#082566',dawn:'#ffb653',day:'#00bfca',sunset:'#ff6a75'}
export function visitor(c,kind,t,w,h,line) {
  const size=Math.min(w,h)/460
  const drift=(w+320*size)*t-160*size
  const floor=kind===4 || kind===6
  c.save()
  c.globalAlpha=Math.sin(t*Math.PI)*.58
  c.translate(floor?w*.81:drift,floor?h-40:kind===3?line+26-110*Math.sin(t*Math.PI):line+(h-line)*(.22+.06*Math.sin(t*8)))
  c.scale(size,size)
  c.fillStyle='#012a43'
  c.strokeStyle='#012a43'
  function shape(path){c.fill(new Path2D(path))}
  function oval(x,y,rx,ry,color) {
    c.fillStyle=color
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()
  }
  const ink='#012a43',gold='#ffcf72'
  const fin=Math.sin(t*23)
  if(kind===0) {
    shape('M-104 0 Q-30 -8 -22 -20 C60 -52 131 -8 84 16 Q40 38 -12 17 L-106 5 Q-125 20 -143 12 L-111 1 L-136 -19 Q-112 -17 -104 0 M25 12 Q5 51 -30 47 L-5 11')
    oval(64,4,2,2,'#a3ebff')
  } else if(kind===1) {
    c.scale(1,.72+fin*.23)
    shape('M-150 0 L-30 -4 Q-6 -13 -46 -98 Q13 -71 40 -19 L65 -24 L49 -6 L49 6 L65 24 L40 19 Q13 71 -46 98 Q-6 13 -30 4Z')
  } else if(kind===2) {
    for(const side of [-1,1]) {
      c.save();c.scale(1,side);c.rotate(fin*.24)
      shape('M20 4 Q52 28 36 49 L2 12 L-30 29 L-18 0Z');c.restore()
    }
    oval(32,0,12,8,ink);oval(0,0,29,18,'#16685e')
    for(let i=-1;i<=1;i++) oval(i*14,0,6,13-4*Math.abs(i),'#5da886')
  } else if(kind===3) {
    c.rotate((t-.5)*2.6)
    shape('M-54 9 Q-15 -12 -19 -26 L3 -12 Q32 -15 39 -3 L59 -1 Q40 6 26 6 L6 12 L-12 26 L-7 9 L-51 14 L-67 25 L-57 9 L-70 1Z')
  } else if(kind===4) {
    c.fillStyle='#9c542b';c.fillRect(-30,-28,60,30)
    c.fillStyle=gold;c.fillRect(-30,-24,60,4);c.fillRect(-5,-24,10,12)
    for(let i=0;i<12;i++) oval(25*Math.sin(i*7),-30-(t*90+i*15)%62,2,2,gold)
  } else if(kind===5) {
    shape('M-9 -10V-29H10V-24H-3V-10M-30 0L-48 -12V12Z')
    oval(0,0,39,18,ink)
    for(let i=-1;i<2;i++) oval(i*16,0,5,5,'#9efaff')
  } else if(kind===6) {
    c.rotate(-.24)
    shape('M-98 -32L79 -32L44 0H-65ZM-20 -32V-112H-16V-32M-11 -102L45 -45H-11ZM-28 -94V-45H-72Z')
  } else {
    for(let i=0;i<145;i++) oval((i*71%211)-105,Math.sin(i*31+t*7)*(i%38),4,1.1,i%3?'#95daeb':ink)
  }
  c.restore()
}

export function conditions() {
  let next=0,kind=-1,start=0,check=0,light,storm=0,rainAt=0
  return (c,now,w,h,line,depth)=>{
    if(now>=check) {light=lightAt(new Date().getHours());check=now+30000}
    if(!rainAt) rainAt=now+18000+Math.random()*33000
    if(now>rainAt) {storm=now+15000;rainAt=now+90000+Math.random()*60000}
    const rain=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(storm-now)/15000))))
    c.save()
    if(line>74) {
      const g=c.createLinearGradient(0,0,0,line*1.8)
      g.addColorStop(0,tint[light]);g.addColorStop(1,'transparent')
      c.globalAlpha=light==='night' ? .52:.23
      c.fillStyle=g;c.fillRect(0,0,w,line*1.8)
      if(light==='night') {
        c.fillStyle='#fffde0';c.beginPath();c.arc(.73*w,.55*line,17,0,7);c.fill()
      }
      if(rain) {
        c.fillStyle='#052448';c.globalAlpha=rain*.24;c.fillRect(0,0,w,line)
        c.globalAlpha=rain*.6;c.strokeStyle='#dcffff';c.lineWidth=1;c.beginPath()
        for(let i=0;i<95;i++) {
          const x=(i*137+now*.04)%w,y=(i*73+now*.55)%line
          c.moveTo(x,y);c.lineTo(x+3,y+13)
        }
        c.stroke()
      }
    }
    if(rain && line<=74) {
      c.globalAlpha=rain*.28
      c.strokeStyle='#bafffa'
      c.beginPath()
      for(let i=0;i<42;i++) {
        const x=(w+i*149-(now*.14)%w)%w,y=(i*97+now*.032)%h
        c.moveTo(x,y);c.lineTo(x+18,y-4)
      }
      c.stroke()
    }
    if(light==='night' || depth>.55) {
      c.fillStyle='#72fff2'
      for(let i=1;i<38;i++) {
        c.globalAlpha=.35+.32*Math.sin(now*.0015+i)
        c.fillRect(w*(i*.618%1),h-(i*83+now*.009)%(Math.max(1,h-line)),2,2)
      }
    }
    c.restore()
    if(!next) next=now+22000+Math.random()*26000
    if(now>next) {
      const options=depth<.12?[0,2,3,7]:depth<.5?[0,1,2,4,7]:[0,1,4,5,6,7]
      kind=options[Math.floor(Math.random()*options.length)]
      if(kind===0) window.dispatchEvent(new Event("ocean-whale"))
      start=now
      next=now+50000+Math.random()*65000
    }
    const t=(now-start)/(kind===3?3500:12000)
    if(kind>=0 && t<1 && (kind!==3 || line>100)) visitor(c,kind,t,w,h,line)
  }
}
