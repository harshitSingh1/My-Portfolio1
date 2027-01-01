import { visitor } from './conditions.js'

export function experiments(food,colors) {
  let mode='',start=0
  function run(event) {
    mode=event.detail
    start=performance.now()
    if(mode==='reset') {food.length=0;mode=''}
  }
  function draw(c,now,w,h,line) {
    if(!mode) return
    const t=Math.max(0,(now-start)/12000)
    if(t>=1){mode='';return}
    if(mode==='feed') {
      food.length=0
      for(let i=0;i<18;i++) food.push({x:w*(i+1)/19,y:line+15+(i*47%90),born:now,color:colors[i%colors.length]})
      mode=''
      return
    }
    if(mode==='whale') return visitor(c,0,t,w,h,line)
    c.save()
    const power=Math.min(1,12*t,12*(1-t))
    c.globalAlpha=power
    if(mode==='lights off' || mode==='weather storm') {
      const g=c.createRadialGradient(w*.4,h*.44,0,w*.4,h*.44,w*.75)
      g.addColorStop(0,'#05172632')
      g.addColorStop(1,mode==='lights off'?'#000617e8':'#00163394')
      c.fillStyle=g
      c.fillRect(0,0,w,h)
    }
    if(mode==='weather storm') {
      c.strokeStyle='#b7fcff80'
      c.lineWidth=1.2
      c.beginPath()
      for(let i=0;i<180;i++){
        const x=(i*137+now*.54)%w,y=(i*61+now*.25)%h
        c.moveTo(x,y);c.lineTo(x+18,y+9)
      }
      c.stroke()
    }
    if(mode==='matrix') {
      c.font='14px monospace'
      c.fillStyle='#65ffa2'
      for(let x=8;x<w;x+=32) for(let j=0;j<10;j++) {
        c.globalAlpha=power*(10-j)*.062
        c.fillText(((x/8+j+Math.floor(now/330))%2).toString(),x,(now*.19+x*37)%(h+150)-j*15)
      }
    }
    if(mode==='party') for(let i=0;i<66;i++) {
      c.fillStyle='hsl('+((i*23+now*.09)%360)+' 96% 70%)'
      c.globalAlpha=power*(.48+.28*Math.sin(i+now*.003))
      c.beginPath()
      c.arc((w+i*143+32*Math.sin(i+t*15))%w,h-(i*87+now*.09)%h,2+i%5,0,7)
      c.fill()
    }
    c.restore()
  }
  return {run,draw}
}
