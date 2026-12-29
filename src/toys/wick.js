import { loop, fit, clamp, damp, lerp } from '../lib.js'

const NIGHT = 7, REWIND = 0.9, MAX = 4
const HUES = ['#62e6d2', '#a68bff', '#6fb1ff', '#8dea9a']

// A pocket version of the game's idea: your last path returns as an echo that fights beside you.
export default function wick(world) {
  const canvas = world.querySelector('.toy canvas'), note = world.querySelector('.toy-note'), toy = world.querySelector('.toy'), g = canvas.getContext('2d')
  let w = 1, h = 1, mode = 'night', t = 0, path = [], echoes = [], foes = [], shots = [], sparks = [], cool = 0, spawn = 0, taken = false
  const foe = (x, y) => ({ x, y, r: 6 + Math.random() * 6, v: 38 + Math.random() * 34 })
  const me = { x: 0, y: 0 }, aim = { x: 0, y: 0 }
  fit(canvas, (a, b, r) => {
    const first = w === 1
    w = a; h = b
    g.setTransform(r, 0, 0, r, 0, 0)
    if (first) {
      me.x = aim.x = w * 0.62; me.y = aim.y = h * 0.42
      for (let i = 0; i < 16; i++) foes.push(foe(w * (0.3 + Math.random() * 0.68), h * (0.12 + Math.random() * 0.7)))
      t = 2.5 // the first night is short, so the idea shows itself quickly
    }
  })
  const steer = (e) => { const b = canvas.getBoundingClientRect(); aim.x = e.clientX - b.left; aim.y = e.clientY - b.top; taken = true }
  toy.addEventListener('pointermove', steer)
  toy.addEventListener('pointerdown', steer)

  const dot = (x, y, r, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1 }
  const glow = (x, y, r, c, a) => { const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, c); s.addColorStop(1, '#0b102600'); g.globalAlpha = a; g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1 }
  const say = () => {
    const n = echoes.length
    note.textContent = n ? `${n === 1 ? 'One past self is' : `${n} past selves are`} fighting with you.` : 'You’re alone. For now.'
  }
  say()

  const job = loop((dt, now) => {
    g.fillStyle = '#0b1026'
    g.fillRect(0, 0, w, h)
    t += dt

    if (mode === 'night') {
      if (!taken) { aim.x = w * (0.62 + Math.cos(now * 0.7) * 0.2); aim.y = h * (0.42 + Math.sin(now * 1.1) * 0.22) }
      me.x = damp(me.x, aim.x, 5, dt); me.y = damp(me.y, aim.y, 5, dt)
      path.push([me.x / w, me.y / h])
      if (t > NIGHT) { mode = 'rewind'; t = 0 }
    } else if (t > REWIND) {
      echoes.push(path)
      if (echoes.length > MAX) echoes.shift()
      path = []; foes = []; shots = []
      mode = 'night'; t = 0
      say()
    }

    const back = mode === 'rewind', k = back ? 1 - t / REWIND : t / NIGHT
    const lights = echoes.map((p, i) => { const q = p[Math.min(p.length - 1, Math.floor(k * p.length))]; return { x: q[0] * w, y: q[1] * h, c: HUES[i % HUES.length] } })
    const self = back ? path[Math.min(path.length - 1, Math.floor(k * path.length))] : null
    const player = { x: self ? self[0] * w : me.x, y: self ? self[1] * h : me.y, c: '#ffd36e' }
    const all = [player, ...lights]

    // Where an earlier life ended, a lantern stays lit.
    echoes.forEach((p) => { const e = p[p.length - 1]; glow(e[0] * w, e[1] * h, 130, '#ffb347', 0.3); dot(e[0] * w, e[1] * h, 4, '#ffcf87', 0.9) })
    g.lineWidth = 2
    ;[[path, '#ffb347'], ...echoes.map((p, i) => [p, HUES[i % HUES.length]])].forEach(([p, c], i) => {
      const end = i ? Math.floor(k * p.length) : p.length
      g.strokeStyle = c; g.globalAlpha = back ? 0.85 : 0.28; g.beginPath()
      for (let j = Math.max(0, back ? 0 : end - 90); j < end; j += 2) g.lineTo(p[j][0] * w, p[j][1] * h)
      g.stroke()
    })
    g.globalAlpha = 1

    if (!back) {
      if ((spawn -= dt) < 0 && foes.length < 46) {
        spawn = 0.2
        const s = Math.random() * 4 | 0, u = Math.random()
        foes.push(foe(s === 0 ? -20 : s === 1 ? w + 20 : u * w, s === 2 ? -20 : s === 3 ? h + 20 : u * h))
      }
      if ((cool -= dt) < 0) {
        cool = 0.2
        for (const a of all) {
          let best = null, d = 280
          for (const f of foes) { const e = Math.hypot(f.x - a.x, f.y - a.y); if (e < d) { d = e; best = f } }
          if (best) shots.push({ x: a.x, y: a.y, vx: ((best.x - a.x) / d) * 560, vy: ((best.y - a.y) / d) * 560, c: a.c, l: 0.7 })
        }
      }
    }
    for (let i = foes.length; i--;) {
      const f = foes[i]
      let near = all[0], d = 1e9
      for (const a of all) { const e = Math.hypot(f.x - a.x, f.y - a.y); if (e < d) { d = e; near = a } }
      const dir = back ? -3 : 1
      if (d > 26 || back) { f.x += ((near.x - f.x) / d) * f.v * dt * dir; f.y += ((near.y - f.y) / d) * f.v * dt * dir }
      let dead = false
      for (let j = shots.length; j--;) if (Math.hypot(shots[j].x - f.x, shots[j].y - f.y) < f.r + 6) { shots.splice(j, 1); dead = true; break }
      if (dead) { for (let s = 0; s < 7; s++) sparks.push({ x: f.x, y: f.y, a: Math.random() * 7, v: 60 + Math.random() * 120, l: 0.45 }); foes.splice(i, 1); continue }
      dot(f.x, f.y, f.r, '#e2275a'); dot(f.x, f.y, f.r * 0.4, '#ff8fb0')
    }
    for (let i = shots.length; i--;) { const s = shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; if ((s.l -= dt) < 0) shots.splice(i, 1); else dot(s.x, s.y, 2.6, s.c) }
    for (let i = sparks.length; i--;) { const s = sparks[i]; s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt; if ((s.l -= dt) < 0) sparks.splice(i, 1); else dot(s.x, s.y, 2, '#ff6a93', s.l * 2) }

    lights.forEach((l) => { glow(l.x, l.y, 90, l.c, 0.35); dot(l.x, l.y, 8, l.c) })
    glow(player.x, player.y, 190, '#ffb347', 0.62)
    dot(player.x, player.y, 11, '#fff6df'); dot(player.x, player.y, 8, '#ffc04d')

    // The night bar fills towards the rewind.
    const bw = Math.min(300, w * 0.6), x = (w - bw) / 2, y = w < 860 ? 100 : 122
    g.lineCap = 'round'; g.lineWidth = 6
    g.strokeStyle = '#26305c'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + bw, y); g.stroke()
    g.strokeStyle = back ? '#5fe3ff' : '#ffb347'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + bw * clamp(k, 0.001), y); g.stroke()
    if (back) { g.fillStyle = '#5fe3ff14'; for (let i = 0; i < h; i += 5) g.fillRect(0, i + ((now * 200) % 5), w, 1.5) }
  })
  return { active: (on) => { job.on = on } }
}
