// One animation loop for the whole page. A toy only runs while its section is on screen.
const jobs = new Set()
let last = performance.now()
const frame = (now) => {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  for (const job of jobs) if (job.on) job.fn(dt, now / 1000)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
export const loop = (fn, on = false) => {
  const job = { fn, on }
  jobs.add(job)
  return job
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt))
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches
export const coarse = matchMedia('(pointer: coarse)').matches

/** Keeps a canvas at its CSS size, sharp but not wasteful. Calls back with CSS pixels. */
export const fit = (canvas, onSize, max = 2) => {
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, r = Math.min(devicePixelRatio || 1, max)
    if (!w || !h) return
    canvas.width = Math.round(w * r)
    canvas.height = Math.round(h * r)
    onSize(w, h, r)
  }
  new ResizeObserver(size).observe(canvas)
  size()
}

/** Pointer position inside an element, in CSS pixels, even while the element is transformed. */
export const at = (el, e) => {
  const b = el.getBoundingClientRect()
  return [e.clientX - b.left, e.clientY - b.top]
}
