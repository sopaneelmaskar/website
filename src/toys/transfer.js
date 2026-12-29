import { loop, fit, ease, clamp, still } from '../lib.js'

const N = 160, GRID = 8
// Small landscapes painted in code: [name, painter]
const hill = (g, y, amp, freq, phase, fill) => {
  g.fillStyle = fill
  g.beginPath(); g.moveTo(0, N)
  for (let x = 0; x <= N; x += 4) g.lineTo(x, y + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 + phase) * amp * 0.35)
  g.lineTo(N, N); g.fill()
}
const sky = (g, a, b) => { const s = g.createLinearGradient(0, 0, 0, N); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, 0, N, N) }
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
const photos = [
  ['Coast trail.jpg', (g) => { sky(g, '#ffd9a0', '#ff9a76'); disc(g, 112, 58, 20, '#fff2cf'); g.fillStyle = '#2f7f97'; g.fillRect(0, 92, N, 70); g.fillStyle = '#ffd9a066'; for (let i = 0; i < 7; i++) g.fillRect(94 + i * 2, 96 + i * 8, 36 - i * 4, 2.5); hill(g, 118, 16, 0.02, 2.2, '#1d4a4d') }],
  ['Dunes.jpg', (g) => { sky(g, '#7cc4e8', '#f7e3bf'); hill(g, 84, 14, 0.025, 1, '#eebf74'); hill(g, 106, 16, 0.022, 3.4, '#dc9a4a'); hill(g, 134, 12, 0.03, 0.4, '#b96e2f') }],
  ['Night pass.jpg', (g) => { sky(g, '#10184a', '#4d4f9c'); disc(g, 46, 40, 13, '#f7f1d8'); for (let i = 0; i < 26; i++) disc(g, (i * 53) % N, (i * 31) % 70, 0.9, '#fff'); g.fillStyle = '#272d66'; g.beginPath(); g.moveTo(0, 130); g.lineTo(52, 62); g.lineTo(84, 104); g.lineTo(118, 50); g.lineTo(N, 116); g.lineTo(N, N); g.lineTo(0, N); g.fill(); g.fillStyle = '#e9ecff'; g.beginPath(); g.moveTo(118, 50); g.lineTo(104, 73); g.lineTo(114, 69); g.lineTo(121, 77); g.lineTo(131, 68); g.fill(); hill(g, 132, 7, 0.05, 0, '#151a40') }],
  ['Lemon tree.jpg', (g) => { sky(g, '#bfe6cf', '#e8f6d8'); for (let i = 0; i < 24; i++) { g.save(); g.translate((i * 47) % N, (i * 71) % N); g.rotate(i); g.fillStyle = i % 2 ? '#2f8a56' : '#4ca866'; g.beginPath(); g.ellipse(0, 0, 25, 10, 0, 0, 7); g.fill(); g.restore() } disc(g, 58, 66, 23, '#ffd42e'); disc(g, 104, 102, 21, '#ffca1a'); disc(g, 51, 58, 6, '#fff3a8') }],
  ['Red barn.jpg', (g) => { sky(g, '#9fd3ee', '#eef6e4'); hill(g, 104, 7, 0.03, 1, '#7cb35c'); g.fillStyle = '#b7332c'; g.fillRect(54, 66, 54, 44); g.fillStyle = '#7e2420'; g.beginPath(); g.moveTo(47, 68); g.lineTo(81, 42); g.lineTo(115, 68); g.fill(); g.fillStyle = '#f6ead9'; g.fillRect(72, 82, 18, 28); hill(g, 126, 5, 0.04, 2, '#5c9444') }],
  ['Tulips.jpg', (g) => { sky(g, '#ffe3ee', '#fff6ec'); for (let i = 0; i < 9; i++) { const x = 12 + i * 17.5, y = 66 + ((i * 37) % 38); g.strokeStyle = '#3f8f52'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, N); g.stroke(); g.fillStyle = ['#e8385f', '#ff8a3d', '#c22f86'][i % 3]; g.beginPath(); g.moveTo(x - 11, y - 14); g.lineTo(x - 5, y - 4); g.lineTo(x, y - 17); g.lineTo(x + 5, y - 4); g.lineTo(x + 11, y - 14); g.quadraticCurveTo(x + 12, y + 12, x, y + 12); g.quadraticCurveTo(x - 12, y + 12, x - 11, y - 14); g.fill() } }],
]

const paint = (draw) => {
  const c = document.createElement('canvas')
  c.width = c.height = N * 2
  const g = c.getContext('2d')
  g.scale(2, 2)
  draw(g)
  return c
}

export default function transfer(world) {
  const toy = world.querySelector('.toy'), air = toy.querySelector(':scope > canvas'), g = air.getContext('2d')
  const [from, to] = toy.querySelectorAll('.tray'), sheet = toy.querySelector('.sheet'), file = toy.querySelector('.sheet-file'), note = toy.querySelector('.toy-note')
  let w = 0, h = 0, trusted = false, waiting = null, got = 0
  const flights = []
  fit(air, (a, b, r) => { w = a; h = b; g.setTransform(r, 0, 0, r, 0, 0) })
  const inToy = (el) => { const a = el.getBoundingClientRect(), b = toy.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, s: a.width } }

  const items = photos.map(([name, draw]) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'shot' })
    b.setAttribute('aria-label', `Send ${name}`)
    const art = paint(draw)
    b.append(art)
    from.append(b)
    const slot = Object.assign(document.createElement('div'), { className: 'slot' })
    to.append(slot)
    return { name, art, b, slot: null, sent: false }
  })
  const slots = [...to.children]

  const fly = (it, start) => {
    it.slot = slots[got++]
    flights.push({ it, start, end: inToy(it.slot), t: still ? 9 : 0 })
    note.textContent = `Sending ${it.name}`
  }
  const send = (it, start) => {
    if (it.sent || waiting) return
    it.sent = true
    it.b.classList.add('away')
    if (trusted) return fly(it, start)
    waiting = { it, start }
    file.textContent = it.name
    sheet.hidden = false
    note.textContent = 'Nothing arrives until the other person accepts.'
  }
  sheet.addEventListener('click', (e) => {
    const a = e.target.dataset?.a
    if (!a || !waiting) return
    sheet.hidden = true
    const { it, start } = waiting
    waiting = null
    if (a === 'yes') { trusted = true; fly(it, start) } else {
      it.sent = false
      it.b.classList.remove('away')
      note.textContent = 'Declined. Nothing was sent.'
    }
  })

  items.forEach((it) => {
    let grab = null, ghost = null
    it.b.addEventListener('pointerdown', (e) => {
      if (it.sent || waiting) return
      const r = it.b.getBoundingClientRect()
      grab = { dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, s: r.width, vx: 0, x: e.clientX, t: e.timeStamp, moved: false }
      it.b.setPointerCapture(e.pointerId)
    })
    it.b.addEventListener('pointermove', (e) => {
      if (!grab) return
      if (!grab.moved && Math.hypot(e.clientX - grab.x0, e.clientY - grab.y0) < 6) return
      if (!grab.moved) {
        grab.moved = true
        ghost = Object.assign(document.createElement('div'), { className: 'ghost' })
        ghost.style.width = ghost.style.height = `${grab.s}px`
        const c = document.createElement('canvas')
        c.width = c.height = N * 2
        c.getContext('2d').drawImage(it.art, 0, 0)
        ghost.append(c)
        document.body.append(ghost)
        it.b.classList.add('away')
      }
      const dt = Math.max(1, e.timeStamp - grab.t)
      grab.vx = grab.vx * 0.6 + ((e.clientX - grab.x) / dt) * 0.4
      grab.x = e.clientX; grab.t = e.timeStamp
      ghost.style.left = `${e.clientX - grab.dx}px`
      ghost.style.top = `${e.clientY - grab.dy}px`
      ghost.style.transform = `rotate(${clamp(grab.vx * 8, -14, 14)}deg) scale(1.06)`
    })
    const drop = (e) => {
      if (!grab) return
      const { moved, vx, s } = grab
      grab = null
      if (!moved) return
      const start = inToy(ghost)
      ghost.remove()
      ghost = null
      const b = toy.getBoundingClientRect()
      it.b.classList.remove('away')
      if (e.type !== 'pointercancel' && (vx > 0.35 || e.clientX > b.left + b.width * 0.5)) send(it, { ...start, s })
      it.justDragged = true
      setTimeout(() => { it.justDragged = false }, 60)
    }
    it.b.addEventListener('pointerup', drop)
    it.b.addEventListener('pointercancel', drop)
    it.b.addEventListener('click', () => { if (!it.justDragged) send(it, inToy(it.b)) })
  })

  const reset = () => {
    got = 0
    slots.forEach((s) => s.replaceChildren())
    items.forEach((it) => { it.sent = false; it.b.classList.remove('away') })
  }

  // A photo crosses as a stream of pieces and is put back together on the other side.
  const job = loop((dt) => {
    g.clearRect(0, 0, w, h)
    for (let i = flights.length; i--;) {
      const f = flights[i], cell = (N * 2) / GRID
      f.t += dt
      let landed = 0
      for (let k = 0; k < GRID * GRID; k++) {
        const cx = k % GRID, cy = (k / GRID) | 0
        const wait = (GRID - cx) * 0.035 + ((k * 37) % 11) * 0.022
        const p = clamp((f.t - wait) / 0.75), q = ease(p)
        if (p >= 1) landed++
        const a = f.start.s / GRID, b = f.end.s / GRID
        const x0 = f.start.x + cx * a, y0 = f.start.y + cy * a, x1 = f.end.x + cx * b, y1 = f.end.y + cy * b
        const arc = Math.sin(q * Math.PI) * (18 + ((k * 29) % 34)) * (k % 2 ? 1 : -1)
        const s = (a + (b - a) * q) * (1 - Math.sin(q * Math.PI) * 0.35)
        g.drawImage(f.it.art, cx * cell, cy * cell, cell, cell, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + arc, s + 0.6, s + 0.6)
      }
      if (landed === GRID * GRID) {
        const c = paint(photos.find((p) => p[0] === f.it.name)[1])
        f.it.slot.replaceChildren(c)
        flights.splice(i, 1)
        note.textContent = got < items.length ? `${f.it.name} arrived. Send another.` : 'All six arrived.'
        if (got === items.length && !flights.length) setTimeout(reset, 2600)
      }
    }
  })
  return { active: (on) => { job.on = on } }
}
