export const zones = [
  ['home', 'Surface', 0],
  ['about', 'Sunlight', 30],
  ['skills', 'Reef', 150],
  ['experience', 'Twilight', 500],
  ['projects', 'Midnight', 1000],
  ['achievements', 'Bioluminescence', 2500],
  ['contact', 'Abyss', 4000],
]

export function sampleDepth(stops, y) {
  let index = 0
  while (index + 1 < stops.length && stops[index + 1] <= y) index++
  const next = stops[index + 1]
  // Browsers may align a fragment at the top edge or below the fixed header.
  // Hold the milestone while that section crosses the header.
  const origin = stops[index] + (index ? 65 : 0)
  const fraction = next == null ? 0 : Math.max(0, (y - origin) / Math.max(1, next - origin))
  const [id, zone, start] = zones[index]
  const end = zones[index + 1]?.[2] ?? start
  return {
    id, zone, y, meters: Math.round(start + (end - start) * fraction),
    progress: (index + fraction) / (zones.length - 1),
    dive: index === 0 ? fraction : 1,
  }
}

// One scroll read per frame. Section offsets change when fonts or lazy sections arrive.
const listeners = new Set()
let frame, observer, stops
function update() {
  frame = null
  if (!stops) {
    const maximum = Math.max(0, document.documentElement.scrollHeight - innerHeight)
    stops = [0]
    for (const [id] of zones.slice(1)) {
      const section = document.getElementById(id)
      if (!section) break
      stops.push(Math.min(maximum, Math.floor(section.getBoundingClientRect().top + scrollY - 64)))
    }
  }
  const state = sampleDepth(stops, Math.max(0, scrollY))
  for (const listener of listeners) listener(state)
}
function schedule() {
  if (frame == null) frame = requestAnimationFrame(update)
}
function measure() {
  stops = null
  schedule()
}
export function subscribeDepth(listener) {
  listeners.add(listener)
  if (listeners.size === 1) {
    observer = new ResizeObserver(measure)
    observer.observe(document.querySelector('main'))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    window.addEventListener('pageshow', measure)
  }
  measure()
  return () => {
    listeners.delete(listener)
    if (listeners.size) return
    cancelAnimationFrame(frame)
    frame = null
    observer.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', measure)
    window.removeEventListener('pageshow', measure)
  }
}

// Use the same measured milestones as the depth gauge, including lazy sections.
export function suboTarget(progress) {
  return Math.min(1, progress * (zones.length - 1) / 2)
}

// Cap the rate on a fast swipe, then ease into the requested position.
export function advanceSubo(current, target, seconds) {
  const gap = target - current
  const dt = Math.min(.05, seconds)
  if (Math.abs(gap) < .001) return target
  return current + Math.sign(gap) * Math.min(dt * .9, Math.abs(gap) * (1 - Math.exp(-9 * dt)))
}
