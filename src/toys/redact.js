// The words really leave the page: a redacted word is replaced by an empty box.
export default function redact(world) {
  const bill = world.querySelector('.bill'), marker = world.querySelector('.marker'), note = world.querySelector('.toy-note'), chips = world.querySelector('.chips')
  const fields = [...bill.querySelectorAll('[data-kind]')].map((el) => ({ el, kind: el.dataset.kind, text: el.textContent }))
  const write = (f) => {
    f.el.replaceChildren(...f.text.split(' ').flatMap((t, i) => [i ? ' ' : '', Object.assign(document.createElement('span'), { className: 'w', textContent: t })]))
  }
  fields.forEach(write)

  const cover = (word) => {
    if (word.classList.contains('gone')) return 0
    word.style.width = `${word.offsetWidth}px`
    word.textContent = ''
    word.classList.add('gone')
    word.setAttribute('role', 'img')
    word.setAttribute('aria-label', 'removed')
    return 1
  }
  const refresh = () => {
    let left = 0
    fields.forEach((f, i) => {
      const open = f.el.querySelector('.w:not(.gone)')
      if (open) left++
      buttons[i].setAttribute('aria-pressed', String(!open))
    })
    undo.hidden = !bill.querySelector('.gone')
    note.textContent = undo.hidden ? 'Or let it find them for you.' : left ? 'Those words are gone from the page, not hidden under a black box.' : 'All private details removed. Try to copy them: there is nothing left to copy.'
  }
  const buttons = fields.map((f) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: f.kind })
    b.onclick = () => { f.el.querySelectorAll('.w').forEach((w, i) => setTimeout(() => { cover(w); refresh() }, i * 50)) }
    return b
  })
  const undo = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Start again', hidden: true })
  undo.onclick = () => { fields.forEach(write); refresh() }
  chips.append(...buttons, undo)

  let from = null
  const box = (e) => {
    const b = bill.getBoundingClientRect()
    return [e.clientX - b.left, e.clientY - b.top]
  }
  bill.addEventListener('pointerdown', (e) => { from = box(e); bill.setPointerCapture(e.pointerId) })
  bill.addEventListener('pointermove', (e) => {
    if (!from) return
    const [x, y] = box(e)
    Object.assign(marker.style, { display: 'block', left: `${Math.min(x, from[0])}px`, top: `${Math.min(y, from[1]) - 4}px`, width: `${Math.abs(x - from[0])}px`, height: `${Math.abs(y - from[1]) + 8}px` })
  })
  const end = (e) => {
    if (!from) return
    from = null
    const m = marker.getBoundingClientRect()
    marker.style.display = 'none'
    if (e.type === 'pointercancel' || m.width < 6) return
    let hit = 0
    bill.querySelectorAll('.w').forEach((w) => {
      const r = w.getBoundingClientRect()
      if (r.right > m.left + 2 && r.left < m.right - 2 && r.bottom > m.top + 3 && r.top < m.bottom - 3) hit += cover(w)
    })
    if (hit) refresh()
  }
  bill.addEventListener('pointerup', end)
  bill.addEventListener('pointercancel', end)
  refresh()
  return { active() {} }
}
