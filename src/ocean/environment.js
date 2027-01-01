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
export function environment(c,w,h,progress,y,flow) {
  const depth = progress*6
  const zone = Math.floor(depth)
  const t = Math.max(0,Math.min(1,(depth-zone-.24)/.76))
  const pulse = Math.sin(Math.PI*t)
  const unit = Math.min(w,h)
  c.save()
  c.globalAlpha = Math.min(1,depth*3)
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
  c.restore()
}
