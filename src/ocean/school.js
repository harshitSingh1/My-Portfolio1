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
  if (nearest < 11) food.splice(food.indexOf(target), 1)
  const phase = time * .00029 + f.group * Math.PI
  let dx = (width * (.5 + .39 * Math.cos(phase)) - f.x) / width
  let dy = (height * (.58 + .24 * Math.sin(phase * 2)) - f.y) / height
  if (lane != null) dy = (lane - f.y) / 90
  if (target) {
    dx = (target.x - f.x) / Math.max(nearest,1)
    dy = (target.y - f.y) / Math.max(nearest,1)
  }
  for (const other of school) {
    if (other === f) continue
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
  swim(f, dx, dy, target ? Math.min(260, f.cruise + nearest * .9) : f.cruise, dt)
}
