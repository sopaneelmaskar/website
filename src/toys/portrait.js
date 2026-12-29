import { loop, fit, clamp, damp, still } from '../lib.js'

const COUNT = 25, MAX = 100
const names = [[14, 'Butterfly light'], [44, 'Loop light'], [74, 'Rembrandt light'], [999, 'Split light']]

// Real output of AI Portrait's lighting engine: one photo, the key light at 25 angles.
export default async function portrait(world) {
  const canvas = world.querySelector('.toy canvas'), lamp = world.querySelector('.lamp'), label = world.querySelector('.light-name')
  const slider = world.querySelector('input'), toy = world.querySelector('.toy'), g = canvas.getContext('2d')
  const frames = await Promise.all(Array.from({ length: COUNT }, (_, i) => new Promise((done) => {
    const im = new Image()
    im.onload = im.onerror = () => done(im)
    im.src = `toys/light/s${String(i).padStart(2, '0')}.webp`
  })))
  let goal = 46, angle = 46, touched = false, shown = '', drawn = null, w = 0, h = 0
  fit(canvas, (a, b, r) => { w = a; h = b; g.setTransform(r, 0, 0, r, 0, 0); drawn = null })

  const aim = (e) => {
    const b = canvas.getBoundingClientRect()
    goal = clamp(((e.clientX - b.left) / b.width - 0.5) * 2.1, -1, 1) * MAX
    touched = true
  }
  toy.addEventListener('pointermove', (e) => { if (e.target !== slider && (e.pointerType === 'mouse' || e.buttons)) aim(e) })
  toy.addEventListener('pointerdown', (e) => { if (e.target !== slider) aim(e) })
  slider.addEventListener('input', () => { goal = +slider.value; touched = true })

  const job = loop((dt, t) => {
    if (!touched && !still) goal = Math.sin(t * 0.55) * 82
    angle = damp(angle, goal, 9, dt)
    if (drawn !== null && Math.abs(drawn - angle) < 0.02) return
    drawn = angle
    const f = ((angle + MAX) / (2 * MAX)) * (COUNT - 1), i = Math.min(COUNT - 2, Math.floor(f))
    g.globalAlpha = 1
    g.drawImage(frames[i], 0, 0, w, h)
    g.globalAlpha = f - i
    g.drawImage(frames[i + 1], 0, 0, w, h)

    const a = (angle * Math.PI) / 180
    const cx = toy.clientWidth / 2, reach = Math.min(cx - 50, w * 0.62)
    const top = toy.clientHeight - h
    lamp.style.transform = `translate3d(${cx + Math.sin(a) * reach}px, ${top + h * 0.03 + (1 - Math.cos(a)) * h * 0.3}px, 0) rotate(${angle * 0.42}deg)`
    const name = names.find(([lim]) => Math.abs(angle) < lim)[1]
    if (name !== shown) label.textContent = shown = name
    if (document.activeElement !== slider) slider.value = angle
  })
  return { active: (on) => { job.on = on } }
}
