// Damped two-dimensional wave equation. Render slopes as glints and troughs.
export function advance(a,b,w,h,pixels) {
  let peak=0
  for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++) {
    const i=y*w+x
    const v=((a[i-1]+a[i+1]+a[i-w]+a[i+w])*.5-b[i])*.968
    b[i]=v
    peak=Math.max(peak,Math.abs(v))
    const slope=(a[i+w]-a[i-w])*.8+(a[i+1]-a[i-1])*.4
    const p=i*4
    pixels[p]=slope>0?205:0
    pixels[p+1]=slope>0?255:55
    pixels[p+2]=slope>0?253:93
    pixels[p+3]=Math.min(136,Math.abs(slope)*85)
  }
  return peak
}

export function wake(root) {
  const canvas=root.querySelector('.wake')
  const ctx=canvas.getContext('2d')
  if(!ctx) return ()=>{}
  let a,b,image,w,h,frame=0,last=0,drop=-Infinity
  function resize() {
    w=canvas.width=Math.min(420,Math.ceil(canvas.clientWidth/3))
    h=canvas.height=Math.min(420,Math.ceil(canvas.clientHeight/2))
    if(!w || !h) return
    a=new Float32Array(w*h)
    b=new Float32Array(w*h)
    image=ctx.createImageData(w,h)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  function draw(now) {
    frame=0
    if(!w || !h || root.classList.contains('still')) {
      ctx.clearRect(0,0,w,h)
      return
    }
    if(now-last<15) { frame=requestAnimationFrame(draw); return }
    last=now
    const peak=advance(a,b,w,h,image.data)
    const prev=a
    a=b
    b=prev
    if(peak>.008) {
      ctx.putImageData(image,0,0)
      frame=requestAnimationFrame(draw)
    } else ctx.clearRect(0,0,w,h)
  }
  function touch(e) {
    if(root.classList.contains('still') || !w || !h) return
    const rect=canvas.getBoundingClientRect()
    const u=(e.clientX-rect.left)/rect.width
    const v=(e.clientY-rect.top)/rect.height
    root.style.setProperty('--look',u-.5)
    root.style.setProperty('--tilt',v-.5)
    const now=performance.now()
    const tap=e.type==='pointerdown'
    if(v<0 || v>1 || (!tap && now-drop<46)) return
    drop=now
    const x=Math.floor(u*w), y=Math.floor(v*h)
    if(x<4 || y<4 || x>=w-4 || y>=h-4) return
    for(let j=-3;j<=3;j++) for(let i=-3;i<=3;i++)
      a[(y+j)*w+x+i]+=(tap?2.4:1.1)*Math.exp(-(i*i+j*j)/3)
    if(!frame) frame=requestAnimationFrame(draw)
  }
  function center() {
    root.style.removeProperty('--look')
    root.style.removeProperty('--tilt')
  }
  root.addEventListener('pointermove',touch)
  root.addEventListener('pointerdown',touch)
  root.addEventListener('pointerleave',center)
  return ()=>{
    observer.disconnect()
    cancelAnimationFrame(frame)
    root.removeEventListener('pointermove',touch)
    root.removeEventListener('pointerdown',touch)
    root.removeEventListener('pointerleave',center)
    center()
    ctx.clearRect(0,0,w,h)
  }
}
