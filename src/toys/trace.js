import { loop, damp, clamp, still } from '../lib.js'

const letters = [
  { d: 'M292 128 C276 84 226 66 182 78 C126 92 112 160 164 184 C204 202 262 202 284 246 C304 296 256 334 202 334 C152 334 116 310 104 268', word: 'S is for sun', pic: 'sun', c: '#c9252f' },
  { d: 'M300 128 C272 80 208 62 156 92 C88 132 84 264 150 310 C204 346 274 328 304 276', word: 'C is for cat', pic: 'cat', c: '#1b63cf' },
  { d: 'M200 72 C110 72 88 146 88 204 C88 270 118 334 200 334 C282 334 312 270 312 204 C312 146 290 72 201 72', word: 'O is for octopus', pic: 'octopus', c: '#b3266a' },
  { d: 'M104 76 L104 226 C104 300 142 334 200 334 C258 334 296 300 296 226 L296 76', word: 'U is for unicorn', pic: 'unicorn', c: '#6549cf' },
  { d: 'M130 72 L130 330 L286 330', word: 'L is for lion', pic: 'lion', c: '#a95300' },
  { d: 'M100 80 L300 80 L100 326 L302 326', word: 'Z is for zebra', pic: 'zebra', c: '#0c7a6e' },
]

export default function trace(world) {
  const $ = (s) => world.querySelector(s)
  const slate = $('.slate'), svg = $('.trace'), base = $('.t-base'), fill = $('.t-fill'), dots = $('.t-dots'), knob = $('.t-knob'), sticker = $('.sticker'), word = $('.word')
  let i = 0, len = 0, pos = 0, goal = 0, held = false, auto = false, done = false
  const set = (k) => {
    i = k % letters.length
    const l = letters[i]
    ;[base, fill, dots].forEach((p) => p.setAttribute('d', l.d))
    len = base.getTotalLength()
    pos = goal = 0
    auto = done = false
    fill.style.strokeDasharray = `${len} ${len}`
    slate.classList.remove('done')
    slate.style.setProperty('--letter', l.c)
    word.style.color = l.c
    word.textContent = ''
    svg.setAttribute('aria-label', `The letter ${l.word[0]} to trace`)
    setTimeout(() => { sticker.src = `toys/${l.pic}.webp` }, 200)
    draw()
  }
  const draw = () => {
    fill.style.strokeDashoffset = len - pos
    fill.style.opacity = pos > 1 ? 1 : 0
    const p = base.getPointAtLength(pos), q = base.getPointAtLength(Math.min(len, pos + 4)), b = pos + 4 > len ? base.getPointAtLength(pos - 4) : p
    const a = pos + 4 > len ? Math.atan2(p.y - b.y, p.x - b.x) : Math.atan2(q.y - p.y, q.x - p.x)
    knob.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${(a * 180) / Math.PI})`)
  }
  const finish = () => {
    done = true
    pos = len
    draw()
    slate.classList.add('done')
    word.textContent = letters[i].word
  }
  const reach = (e) => {
    const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 400, y = ((e.clientY - r.top) / r.height) * 400
    // Look a little way ahead on the path, so a finger can't skip across the letter.
    let best = goal, near = 74
    for (let s = goal; s <= Math.min(len, goal + 90); s += 6) {
      const p = base.getPointAtLength(s), d = Math.hypot(p.x - x, p.y - y)
      if (d <= near) { near = d; best = s }
    }
    goal = best > len - 14 ? len : best
  }
  slate.addEventListener('pointerdown', (e) => {
    if (done) return set(i + 1)
    held = true
    auto = false
    slate.setPointerCapture(e.pointerId)
    reach(e)
  })
  slate.addEventListener('pointermove', (e) => { if (held && !done) reach(e) })
  const up = () => { held = false }
  slate.addEventListener('pointerup', up)
  slate.addEventListener('pointercancel', up)
  $('.show').addEventListener('click', () => { if (done) set(i); auto = true; if (still) { goal = len } })
  $('.next').addEventListener('click', () => set(i + 1))
  set(0)

  const job = loop((dt) => {
    if (done) return
    if (auto) goal = clamp(goal + dt * 420, 0, len)
    if (Math.abs(goal - pos) < 0.1 && goal < len) return
    pos = damp(pos, goal, 18, dt)
    if (len - pos < 3) finish()
    else draw()
  })
  return { active: (on) => { job.on = on } }
}
