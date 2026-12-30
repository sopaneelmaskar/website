import { clamp, ease, still, loop } from './lib.js'

const toys = {
  portrait: () => import('./toys/portrait.js'),
  redact: () => import('./toys/redact.js'),
  road: () => import('./toys/road.js'),
  transfer: () => import('./toys/transfer.js'),
  trace: () => import('./toys/trace.js'),
  wick: () => import('./toys/wick.js'),
  snake: () => import('./toys/snake.js'),
}

const games = { wickloop: 'wickloop', snakegrows: 'snake' }

const $ = (s, el = document) => el.querySelector(s)
const root = document.documentElement
const dock = $('.dock')
const header = $('.top')
const upLink = $('.to-top')
const hero = $('.hero')
const ICON = 132

const sections = [...document.querySelectorAll('.app')].map((el, i) => {
  const slug = el.id
  const stage = $('.stage', el)
  const world = $('.world', el)
  const icon = new Image()
  icon.src = $(`[data-app="${slug}"] img`, dock).src
  icon.className = 'launch-icon'
  icon.alt = ''
  stage.append(icon)
  const label = document.createElement('span')
  label.className = 'launch-label'
  label.textContent = $('h2', el).textContent
  label.setAttribute('aria-hidden', 'true')
  $('.pin', el).append(label)
  return { el, slug, stage, world, icon, label, i, link: $(`[data-app="${slug}"]`, dock), h2: $('h2', el), toy: null, loading: false }
})

/* Scroll: every section is pinned under the next one, which opens out of its app icon. */
let vw = 0, vh = 0, open = false, scene = null
const measure = () => {
  vw = root.clientWidth
  vh = $('.pin', sections[0].el).offsetHeight || innerHeight
  open = !still && innerHeight >= 520
  root.classList.toggle('open', open)
  sections.forEach((s) => {
    s.inks = getComputedStyle(s.world)
    s.ink = s.inks.color
    s.label.style.color = s.i ? sections[s.i - 1].ink : ''
    if (!open) s.stage.style.cssText = s.icon.style.cssText = ''
  })
  tops()
  update()
}
const tops = () => sections.forEach((s) => { s.top = s.el.getBoundingClientRect().top + scrollY })

// Fetches a game's files ahead of time, so it opens as soon as someone presses Play.
const warmed = new Set()
const warm = async (game) => {
  if (!game || warmed.has(game) || navigator.connection?.saveData) return
  warmed.add(game)
  try {
    const page = await (await fetch(`play/${game}/index.html`)).text()
    await Promise.all([...page.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map(async ([, file]) => (await fetch(`play/${game}/${file}`)).arrayBuffer()))
  } catch { warmed.delete(game) }
}

const load = (s) => {
  if (s.loading) return
  s.loading = true
  warm(games[s.slug])
  toys[s.el.dataset.toy]().then(async (m) => {
    s.toy = await m.default(s.world)
    update()
  }).catch((err) => {
    console.error(s.slug, err)
    setTimeout(() => { s.loading = false }, 2000) // a dropped connection: try again on the next scroll
  })
}

let shown = null, nav = '', settled = false
function update() {
  const y = scrollY
  let here = null, under = null
  sections.forEach((s, i) => {
    const r = s.top - y
    const next = sections[i + 1]
    const p = clamp(1 - r / vh)
    const covered = next ? next.top - y <= 0 : r < -s.el.offsetHeight
    const seen = open ? p > 0.1 && !covered : r < vh && r > -s.el.offsetHeight
    // Load what is close by, not what was jumped over. The opening scene goes first, unless someone is already here.
    const passed = next && next.top - y < -vh
    if (!passed && (settled ? r < vh * 2.2 : p > 0)) load(s)
    s.toy?.active(seen)
    if (p > 0.55) here = s
    if (p > 0.95) under = s
    if (!open) return

    const pop = i ? ease(clamp(p / 0.2)) : 1, grow = ease(clamp((p - 0.2) / 0.72))
    if (p <= 0 || covered) {
      // Clipped away, not hidden, so the keyboard can still reach it.
      if (p <= 0) { s.stage.style.clipPath = 'inset(50%)'; s.stage.style.transform = ''; s.label.style.opacity = 0 }
      if (covered) { s.stage.style.clipPath = 'none'; s.stage.style.transform = '' }
      return
    }
    const size = ICON * pop
    const w = size + (vw - size) * grow, h = size + (vh - size) * grow
    const x = (vw - w) / 2, top = (vh - h) / 2
    const radius = Math.max(0, Math.min(w, h) * 0.235 * (1 - grow ** 3))
    s.stage.style.transform = r > 0 ? `translate3d(0,${-r}px,0)` : ''
    s.stage.style.clipPath = grow >= 1 ? 'none' : `inset(${top}px ${x}px round ${radius}px)`
    s.icon.style.transform = `scale(${Math.max(w, h) / ICON})`
    s.icon.style.opacity = 1 - clamp((grow - 0.06) / 0.4)
    s.label.style.transform = r > 0 ? `translate3d(0,${-r}px,0)` : ''
    s.label.style.opacity = clamp(pop * 2 - 1) * (1 - clamp(grow / 0.06))
    s.h2.style.setProperty('--open', clamp((grow - 0.35) / 0.65).toFixed(3))
  })

  const first = sections[0].top - vh
  scene?.scroll(clamp(y / Math.max(1, first)))
  const text = $('.hero-text')
  if (open) {
    const gone = clamp(y / (first * 0.62))
    text.style.opacity = 1 - gone
    text.style.transform = `translate3d(0,${-y * 0.55}px,0)`
    text.style.visibility = gone >= 1 ? 'hidden' : ''
  }

  const end = $('.promise').getBoundingClientRect().top
  const past = end < vh * 0.5
  if (past) here = null
  if (end < 40) under = null
  header.classList.toggle('bar', end < vh) // from here on the page scrolls under the header
  const ink = under ? [under.ink, under.inks.getPropertyValue('--bg')] : ['', '']
  if (ink[0] !== nav) {
    nav = ink[0]
    root.style.setProperty('--nav', ink[0])
    root.style.setProperty('--nav-under', ink[1])
  }
  if (here !== shown) {
    shown = here
    sections.forEach((s) => {
      s.link.classList.toggle('here', s === here)
      s === here ? s.link.setAttribute('aria-current', 'true') : s.link.removeAttribute('aria-current')
    })
  }
  dock.classList.toggle('up', y > vh * 0.75 && !past)
  upLink.classList.toggle('on', y > 8)
}

let queued = false
addEventListener('scroll', () => {
  if (queued) return
  queued = true
  requestAnimationFrame(() => { queued = false; update() })
}, { passive: true })
let wide = innerWidth
addEventListener('resize', () => {
  // Phones resize the window while their toolbars slide away. Only react to real changes.
  if (Math.abs(innerWidth - wide) < 2 && matchMedia('(pointer: coarse)').matches) return
  wide = innerWidth
  measure()
})

// Reaching a control with the keyboard opens the section it lives in.
sections.forEach((s) => s.world.addEventListener('focusin', (e) => {
  const settled = scrollY >= s.top && scrollY <= s.top + s.el.offsetHeight - vh * 2
  if (open && e.target.matches(':focus-visible') && !settled) scrollTo(0, s.top + 1)
}))

const go = (slug, jump) => {
  const s = sections.find((x) => x.slug === slug)
  if (!s) return false
  tops()
  scrollTo({ top: s.top + 1, behavior: jump || still || Math.abs(s.top - scrollY) > vh * 4 ? 'auto' : 'smooth' })
  return true
}
// Back to the start. From far down it skips to the first app, which then closes into its icon on the way up.
const toTop = () => {
  tops()
  if (!still) scrollTo(0, Math.min(scrollY, sections[0].top))
  scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
  $('.brand').focus({ preventScroll: true })
  history.replaceState(null, '', location.pathname + location.search)
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]')
  if (a?.hash === '#top') { e.preventDefault(); toTop(); return }
  if (a && go(a.hash.slice(1))) { e.preventDefault(); history.replaceState(null, '', a.hash) }
})

/* The two games, full screen */
const player = $('.player')
document.addEventListener('click', (e) => {
  const start = e.target.closest('[data-play]')
  if (!start) return
  const game = start.dataset.play
  player.setAttribute('aria-label', game === 'snake' ? 'SnakeGrows' : 'Wickloop')
  player.dataset.game = game
  $('iframe', player).src = `play/${game}/index.html`
  player.showModal()
  $('iframe', player).focus()
})
$('.close', player).addEventListener('click', () => player.close())
player.addEventListener('close', () => { $('iframe', player).src = 'about:blank' })

/* Contact (left out of the page when no address is set) */
const form = $('.ask')
form?.addEventListener('submit', (e) => {
  e.preventDefault()
  const d = new FormData(form)
  const body = [d.get('msg'), d.get('name') && `\n${d.get('name')}`].filter(Boolean).join('\n')
  location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(d.get('kind'))}&body=${encodeURIComponent(body)}`
})
$('.copy-mail')?.addEventListener('click', async (e) => {
  await navigator.clipboard.writeText(form.dataset.mail)
  e.target.textContent = 'Copied'
  setTimeout(() => { e.target.textContent = 'Copy' }, 1800)
})

measure()
addEventListener('load', measure)
document.fonts?.ready.then(() => { tops(); update() })

// A shared link opens its section. On a reload the browser puts the reader back where they were.
if (location.hash && performance.getEntriesByType('navigation')[0]?.type === 'navigate') requestAnimationFrame(() => go(location.hash.slice(1), true))

// The tiles' pictures come down next to the 3D code instead of after it.
const faces = sections.map((s) => Object.assign(new Image(), { crossOrigin: 'anonymous', src: s.icon.src.replace('-180', '') }))
import('./hero.js').then((m) => {
  scene = m.default($('.hero-gl'), $('.tile-tag'), sections.map((s, i) => ({ slug: s.slug, name: s.h2.textContent, icon: faces[i].src })), { icon: ICON, go })
  loop(() => {
    const on = scrollY < sections[0].top
    if (on || scene.wasOn) scene.draw()
    scene.wasOn = on
  }, true)
  update()
}).catch((err) => { console.error('hero', err); hero.classList.add('flat') }).finally(() => {
  settled = true
  update()
  // Fetch the rest quietly, so fast scrollers never wait for a demo.
  Object.values(toys).forEach((get) => get().catch(() => {}))
})
