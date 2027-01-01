// Scroll positions drive choreography. Only current drag decays with time.
export function currentAfter(flow, delta, ms, height) {
  const speed = Math.max(-1, Math.min(1, delta * 600 / (height * Math.max(8, ms))))
  return flow + (speed - flow) * (1 - Math.exp(-ms / (delta ? 60 : 150)))
}

const tau = 2 * Math.PI
function oval(c,x,y,a,b,color,angle=0) {
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,a,b,angle,0,tau)
  c.fill()
}
function animal(c,x,y,size,t,turtle) {
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  c.rotate(-.12 + .09*Math.sin(t*tau))
  const ink = turtle ? '#064151' : '#011826'
  const flap = Math.sin(t*tau*2)
  if (turtle) {
    for (const side of [-1,1]) {
      oval(c,14,side*19,23,6,ink,side*(.85+.36*flap))
      oval(c,-22,side*13,12,5,ink,-side*.6)
    }
    oval(c,32,0,12,8,'#237d7f')
    oval(c,37,-2,1.6,1.6,ink)
    oval(c,0,0,30,20,'#86d7ae')
    oval(c,0,0,28,18,'#115462')
    for (let i=-1;i<=1;i++) oval(c,i*15,0,7,14-Math.abs(i)*4,'#359487')
  } else {
    c.fillStyle=ink
    c.beginPath()
    c.moveTo(-50,0)
    c.bezierCurveTo(-23,-5,-12,-24,31,-16)
    c.bezierCurveTo(68,-11,60,14,24,16)
    c.quadraticCurveTo(-8,19,-50,3)
    c.fill()
    oval(c,-51,1,4,17,ink,.45+flap*.32)
    oval(c,4,19,24,5,ink,-.55)
    oval(c,35,3,.8,.8,'#5898a4')
  }
  c.restore()
}

export function environment(c,w,h,progress,y,flow) {
  const depth = progress*6
  const zone = Math.floor(depth)
  const t = Math.max(0,Math.min(1,(depth-zone-.24)/.76))
  const pulse = Math.sin(Math.PI*t)
  const light = Math.max(0,1-depth/3)
  const unit = Math.min(w,h)
  c.save()
  c.globalAlpha = Math.min(1,depth*3)
  if (light) {
    const sun = c.createLinearGradient(0,0,0,h*.8)
    sun.addColorStop(0,'rgba(166,255,241,'+light*.14+')')
    sun.addColorStop(1,'transparent')
    c.fillStyle=sun
    for (let i=0;i<6;i++) {
      const x=w*(.13+i*.14+.03*Math.sin(depth+i))
      c.beginPath()
      c.moveTo(x,0)
      c.lineTo(x+w*.025,0)
      c.lineTo(x+w*.34,h)
      c.lineTo(x+w*.15,h)
      c.fill()
    }
  }
  // Separate near and far suspended plankton by projected scroll distance.
  for (let i=1;i<=(w<650?42:94);i++) {
    const z=.16+(i*37%89)/100
    const x=w*(i*73%101)/101+z*14*Math.sin(i+y*.002)
    const py=h*(((i*.618-y*z*.62/h)%1+1)%1)
    oval(c,x,py,.6+z,.6+z*(1+Math.abs(flow)*4),'#a7f6ff68')
    if (flow<-.28 && i%3===0) {
      c.strokeStyle='#b3f7ff88'
      c.lineWidth=1
      c.beginPath()
      c.arc(x,py,2+z*6,0,tau)
      c.stroke()
    }
  }
  if (depth>1 && depth<3) {
    c.globalAlpha=.74*Math.sin((depth-1)*Math.PI/2)
    for (const side of [-1,1]) {
      c.save()
      c.translate(side===1?0:w,h)
      c.scale(side,1)
      for (let i=0;i<9;i++) {
        const x=unit*(.01+i*.011)
        const len=unit*(.12+.19*Math.abs(Math.sin(i*7)))
        const bend=unit*(.028*Math.sin(i+depth*9)+flow*.075)
        c.fillStyle=i%2?'#147677':'#299889'
        c.beginPath()
        c.moveTo(x,0)
        c.bezierCurveTo(x-18,-len*.4,x+bend+12,-len*.69,x+bend,-len)
        c.bezierCurveTo(x+bend+24,-len*.65,x-3,-len*.4,x+9,0)
        c.fill()
      }
      c.restore()
    }
  }
  c.globalAlpha=pulse*.69
  if (zone===1) animal(c,(w+200)*t-100,h*(.33+.1*Math.sin(t*tau)),unit/400,t,true)
  if (zone===2) {
    // Branching sea fans on opposite walls of the canyon.
    for (const side of [-1,1]) {
      c.save()
      c.translate(side===1?0:w,h*(1.24-.57*t))
      c.scale(side*unit/600,unit/600)
      c.lineCap='round'
      const branch=(x,y,a,len,n)=>{
        const u=x+Math.sin(a)*len, v=y-Math.cos(a)*len
        c.strokeStyle=['#ffab89','#ee7c78','#ad506a','#5f365c','#203453'][n]
        c.lineWidth=2+n*n
        c.beginPath()
        c.moveTo(x,y)
        c.lineTo(u,v)
        c.stroke()
        if(n) for(const dir of [-1,1]) branch(u,v,a+dir*.46,len*.68,n-1)
      }
      for(let i=0;i<4;i++) branch(-20,-i*135,.48,59+12*t,4)
      c.restore()
    }
  }
  if (zone===3) {
    c.fillStyle='#00142333'
    c.fillRect(0,0,w,h)
    c.globalAlpha=pulse*.48
    animal(c,w*(1.55*t-.28),h*(.19+.05*Math.sin(t*tau)),w/205,t,false)
  }
  if (zone>=4 && zone<6 && pulse>0) {
    const scan=zone===4
    const cx=w*(scan ? .16+.68*t:.5), cy=h*(scan ? .34:.49)
    if(scan) {
      const beam=c.createLinearGradient(0,0,cx,cy)
      beam.addColorStop(0,'#94faff55')
      beam.addColorStop(1,'#70edff05')
      c.fillStyle=beam
      for(const offset of [0,18]) {
        c.beginPath()
        c.moveTo(0,h*.65+offset)
        c.lineTo(cx,cy-h*.14+offset)
        c.lineTo(cx,cy+h*.1+offset)
        c.fill()
      }
    }
    for(let i=0;i<32;i++) {
      const a=i*2.4
      const r=scan ? .17:(.08+t*t*.76)
      const x=cx+w*r*Math.cos(a)*(1-i%5*.1)
      const py=cy+h*r*Math.sin(a)
      const color=i%2?'#6bfff3':'#d8a2ff'
      const glow=c.createRadialGradient(x,py,0,x,py,16)
      glow.addColorStop(0,color+'88')
      glow.addColorStop(1,color+'00')
      oval(c,x,py,16,16,glow)
      oval(c,x,py,3,1.8,color,a)
    }
  }
  c.restore()
}
