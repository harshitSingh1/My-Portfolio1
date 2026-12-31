import { useEffect, useRef } from "react"

const fishColors = ["#fbbf24", "#f87171", "#60a5fa", "#34d399", "#f472b6", "#a78bfa", "#facc15", "#84cc16", "#22d3ee", "#f97316"]
const sprinkleColors = ["#f87171", "#fbbf24", "#60a5fa", "#34d399", "#f472b6", "#a78bfa", "#facc15", "#22d3ee", "#fb7185"]

export default function SmallFishSwarm() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let width, height, frame, last = 0, lastFeed = 0
    const food = []
    const fish = Array.from({ length: innerWidth < 700 ? 12 : 25 }, (_, i) => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      speed: 40 + Math.random() * 45, color: fishColors[i % fishColors.length]
    }))

    function resize() {
      width = innerWidth
      height = innerHeight
      const scale = Math.min(devicePixelRatio, 1.5)
      canvas.width = width * scale
      canvas.height = height * scale
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
    }

    function feed(event) {
      if (motion.matches || event.target.closest?.('input,textarea,a,button')) return
      if (event.type === 'pointermove' && (event.pointerType !== 'mouse' || event.timeStamp - lastFeed < 150)) return
      lastFeed = event.timeStamp
      if (food.length >= 16) food.shift()
      food.push({ x: event.clientX, y: event.clientY, expires: performance.now() + 3000,
        color: sprinkleColors[Math.floor(Math.random() * sprinkleColors.length)] })
    }

    function draw(now) {
      frame = requestAnimationFrame(draw)
      if (now - last < 32) return
      const dt = Math.min(0.06, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, width, height)
      while (food.length && food[0].expires < now) food.shift()
      for (const pellet of food) {
        pellet.y += dt * 14
        ctx.fillStyle = pellet.color
        ctx.fillRect(pellet.x, pellet.y, 4, 4)
      }
      fish.forEach((f, i) => {
        const target = food[0]
        const dx = target ? target.x - f.x : 1
        const dy = target ? target.y - f.y : Math.sin(now / 1200 + i) * 0.4
        const distance = Math.hypot(dx, dy)
        if (target && distance < 8) food.shift()
        const step = dt * f.speed * (target ? 2 : 1) / Math.max(distance, 1)
        f.x += dx * step
        f.y = Math.max(0, Math.min(height, f.y + dy * step))
        if (f.x > width + 16) f.x = -16
        ctx.save()
        ctx.translate(f.x, f.y)
        ctx.scale(dx < 0 ? -1 : 1, 1)
        ctx.fillStyle = f.color
        ctx.beginPath()
        ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2)
        ctx.moveTo(-7, 0)
        ctx.lineTo(-14, -5)
        ctx.lineTo(-14, 5)
        ctx.fill()
        ctx.fillStyle = '#101827'
        ctx.fillRect(5, -2, 3, 3)
        ctx.restore()
      })
    }

    function sync() {
      cancelAnimationFrame(frame)
      if (motion.matches || document.hidden) ctx.clearRect(0, 0, width, height)
      else frame = requestAnimationFrame(draw)
    }
    resize()
    sync()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', feed)
    window.addEventListener('click', feed)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', feed)
      window.removeEventListener('click', feed)
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
    }
  }, [])
  return <canvas ref={ref} className="fixed inset-0 w-full h-full pointer-events-none z-10" />
}
