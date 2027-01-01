// Turn along the shorter arc, then advance in the direction the nose points.
export function swim(fish, dx, dy, speed, dt) {
  const delta = Math.atan2(dy, dx) - fish.angle
  const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
  const limit = dt * (fish.cruise / 25 + 2)
  fish.angle += Math.max(-limit, Math.min(limit, turn))
  const desired = speed * (1 - Math.min(.7, Math.abs(turn) * .35))
  fish.speed += (desired - fish.speed) * (1 - Math.exp(-4 * dt))
  fish.x += Math.cos(fish.angle) * dt * fish.speed
  fish.y += Math.sin(fish.angle) * dt * fish.speed
}

export function steer(f, school, food, width, height, time, dt, lane) {
  let target, nearest = Infinity
  for (const pellet of food) {
    const distance = Math.hypot(pellet.x - f.x, pellet.y - f.y)
    if (distance < nearest) {
      nearest = distance
      target = pellet
    }
  }
  if (nearest < 11) {
    food.splice(food.indexOf(target), 1)
    f.meals = f.ateAt>time-3600 ? f.meals+1 : 1
    f.ateAt=time
    if (f.meals>=3) {f.full=time+4400;f.meals=0}
  }
  const phase = time * .00029 + f.group * Math.PI
  let dx = (width * (.5 + .39 * Math.cos(phase)) - f.x) / width
  let dy = (height * (.58 + .24 * Math.sin(phase * 2)) - f.y) / height
  if (lane != null) dy = (lane - f.y) / 90
  if (target) {
    dx = (target.x - f.x) / Math.max(nearest,1)
    dy = (target.y - f.y) / Math.max(nearest,1)
  }
  for (const other of school) {
    if (other === f || other.hidden || other.diedAt != null) continue
    const x = f.x - other.x, y = f.y - other.y
    const d = Math.hypot(x,y)
    if (d < 36) {
      const spread = (36 - d) / (Math.max(d,1) * (target ? 65 : 30))
      dx += x * spread
      dy += y * spread
    } else if (!target && d < 115 && other.group === f.group) {
      dx += .055 * Math.cos(other.angle) - x * .00055
      dy += .055 * Math.sin(other.angle) - y * .00055
    }
  }
  if (!target) dy += .12 * Math.sin(time * .002 + f.phase)
  if (f.x < 24 || f.x > width-24) dx += f.x < 24 ? 1.6 : -1.6
  if (f.y < 84 || f.y > height-24) dy += f.y < 84 ? 1.6 : -1.6
  if (f.fleeUntil > time && f.x > 30 && f.x < width-30 && f.y > 90 && f.y < height-30) {
    swim(f, f.x - f.sourceX, f.y - f.sourceY, 235, dt)
    return
  }
  swim(f, dx, dy, target ? Math.min(260, f.cruise + nearest * .9) : f.cruise, dt)
}

export const fishColors = [
  '#55eaff','#ff759f','#ffba40','#90f087','#aa8cff','#ff7554',
  '#43ffd1','#ffe858','#80aaff','#ff89ef','#cdf66b','#6ab5ff',
]
export const foodColors = ['#ffca59','#fa548a','#4beeff','#9bff60','#cb88ff','#ff744a']

export function warningDelay(random = Math.random) {
  return 10000 + random() * 2000
}

// Fire one bolt at a time. Misses pass beside the target.
export function fire(subo, candidates, now, random = Math.random) {
  const target = candidates.find(f => {
    const distance = Math.hypot(f.x-subo.x,f.y-subo.y)
    return f.diedAt == null && distance <= subo.range && distance > subo.hull && !(f.fleeUntil > now)
  })
  if (!target) return null
  const angle = Math.atan2(target.y-subo.y,target.x-subo.x)
  const hit = random() < .6
  return {
    target, hit, start:now,
    x:subo.x + subo.hull*Math.cos(angle),
    y:subo.y + subo.hull*Math.sin(angle),
    missX:hit ? 0 : -42*Math.sin(angle),
    missY:hit ? 0 : 42*Math.cos(angle),
  }
}

export const flight = 155

export function strike(fish, shot, now) {
  if (!shot.hit || fish.diedAt != null) return
  fish.hits = (fish.hits ?? 0) + 1
  if (fish.hits === 3) {
    fish.diedAt = now
    return
  }
  fish.fleeUntil = now + 225
  fish.sourceX = shot.x
  fish.sourceY = shot.y
}

// Both timers start at the lethal impact. Keep the original fish and palette.
export function respawn(fish, now, width, height, waterline, random = Math.random) {
  if (fish.diedAt == null || now - fish.diedAt < 7000) return false
  const left = random() < .5
  Object.assign(fish, {
    x:left ? 18 : width-18, y:waterline + (height-waterline)*(.2+.6*random()),
    speed:fish.cruise, angle:left ? 0 : Math.PI, alpha:0, hits:0, diedAt:null, fleeUntil:0,
  })
  return true
}
