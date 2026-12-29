import { loop, fit } from '../lib.js'

// The real game runs in the phone. Around it, a giant snake hunts whatever you drop on the grass.
export default function snake(world) {
  const canvas = world.querySelector('.field'), g = canvas.getContext('2d'), phone = world.querySelector('.phone'), frame = phone.querySelector('iframe')
  let cell = 34, cols = 1, rows = 1, body = [], food = null, clock = 0, grow = 0
  const rand = (n) => (Math.random() * n) | 0
  const place = () => { food = [rand(cols - 2) + 1, rand(rows - 4) + 2] }
  fit(canvas, (w, h, r) => {
    cell = w < 700 ? 22 : 34
    cols = Math.ceil(w / cell); rows = Math.ceil(h / cell)
    g.setTransform(r, 0, 0, r, 0, 0)
    if (!body.length) { body = Array.from({ length: 14 }, (_, i) => [14 - i, rows >> 1]); place() }
  })
  world.addEventListener('click', (e) => {
    if (e.target !== canvas) return
    const b = canvas.getBoundingClientRect()
    food = [Math.floor((e.clientX - b.left) / cell), Math.floor((e.clientY - b.top) / cell)]
  })
  const step = () => {
    const [x, y] = body[0]
    const free = ([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows && !body.some((s, i) => i < body.length - 1 && s[0] === a && s[1] === b)
    const way = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(free)
      .sort((a, b) => Math.abs(a[0] - food[0]) + Math.abs(a[1] - food[1]) - Math.abs(b[0] - food[0]) - Math.abs(b[1] - food[1]))
    if (!way.length) { body = body.slice(0, 5); return }
    body.unshift(way[0])
    if (way[0][0] === food[0] && way[0][1] === food[1]) { grow += 3; place() }
    if (grow && body.length < 46) grow--
    else { grow = 0; body.pop() }
  }
  const job = loop((dt) => {
    if ((clock += dt) < 0.095) return
    clock = 0
    step()
    g.clearRect(0, 0, canvas.width, canvas.height)
    g.fillStyle = '#8aad4c'
    for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) g.fillRect(x * cell + cell / 2 - 1.5, y * cell + cell / 2 - 1.5, 3, 3)
    g.fillStyle = '#5f8129'
    const gap = 2
    body.forEach(([x, y], i) => {
      g.fillStyle = i ? '#5f8129' : '#3e5a16'
      g.fillRect(x * cell + gap, y * cell + gap, cell - gap * 2, cell - gap * 2)
      const n = body[i + 1]
      if (n) { g.fillStyle = '#5f8129'; g.fillRect(((x + n[0]) / 2) * cell + gap * 2, ((y + n[1]) / 2) * cell + gap * 2, cell - gap * 4, cell - gap * 4) }
    })
    g.save()
    g.translate((food[0] + 0.5) * cell, (food[1] + 0.5) * cell)
    g.rotate(Math.PI / 4)
    g.fillStyle = '#3e5a16'
    g.fillRect(-cell * 0.3, -cell * 0.3, cell * 0.6, cell * 0.6)
    g.restore()
  })

  // The game is laid out for a real phone, so in a smaller frame it is shown scaled down.
  new ResizeObserver(() => {
    const k = Math.min(1, phone.clientWidth / 375)
    Object.assign(frame.style, { width: `${100 / k}%`, height: `${100 / k}%`, transform: `scale(${k})` })
  }).observe(phone)

  // On a small screen the game opens full size instead (see main.js).
  const start = phone.querySelector('.phone-start'), small = matchMedia('(max-width: 860px)')
  const pick = () => (small.matches ? (start.dataset.play = 'snake') : delete start.dataset.play)
  small.addEventListener('change', pick)
  pick()
  start.addEventListener('click', () => {
    if (small.matches) return
    // Loaded only now: the game takes the keyboard as soon as it opens.
    frame.onload = () => frame.contentWindow?.focus()
    frame.src = 'play/snake/index.html'
    phone.classList.add('on')
  })
  return {
    active(on) {
      if (!on && phone.classList.contains('on')) { phone.classList.remove('on'); frame.onload = null; frame.src = 'about:blank' }
      job.on = on
    },
  }
}
