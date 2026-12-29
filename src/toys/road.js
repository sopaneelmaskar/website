import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, Mesh, InstancedMesh, Object3D, Shape, ExtrudeGeometry, BoxGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry,
  MeshStandardMaterial, MeshBasicMaterial, SpotLight, HemisphereLight, Vector3, CanvasTexture, SpriteMaterial, Sprite, AdditiveBlending, SRGBColorSpace, ACESFilmicToneMapping,
} from 'three'
import { loop, fit, clamp, damp, lerp, coarse } from '../lib.js'

const LANE = 3.6, CRUISE = 74, TOP = 128, EYE = 1.35
const GREEN = '#7df58a', AMBER = '#ffc23d', RED = '#ff4a3d'

const glowMap = () => {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d'), s = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  s.addColorStop(0, '#fff'); s.addColorStop(0.25, '#ffffff88'); s.addColorStop(1, '#fff0')
  g.fillStyle = s
  g.fillRect(0, 0, 64, 64)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

const kinds = {
  Car: { size: [1.8, 1.42, 4.3], paint: ['#8d99a6', '#a33a33', '#3a5f94', '#d7d9d6', '#30363b'] },
  Truck: { size: [2.4, 3.2, 8], paint: ['#c9cdc6', '#c98a2f'] },
  Motorcycle: { size: [0.8, 1.6, 2.1], paint: ['#ba3b2d', '#d6d6d0'] },
}

const build = (kind, glow) => {
  const { size: [w, h, l], paint } = kinds[kind]
  const car = new Group()
  const body = new MeshStandardMaterial({ color: paint[(Math.random() * paint.length) | 0], roughness: 0.35, metalness: 0.35 })
  const dark = new MeshStandardMaterial({ color: '#0b0e10', roughness: 0.25, metalness: 0.5 })
  const lamp = new MeshBasicMaterial({ color: '#ff2a1e' })
  const add = (geo, mat, x, y, z) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); car.add(m); return m }
  if (kind === 'Car') {
    // Side profile, extruded across the width.
    const side = (pts) => { const s = new Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s }
    const slab = (pts, width, mat) => {
      const g = new ExtrudeGeometry(side(pts), { depth: width - 0.16, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 })
      g.translate(0, 0, -(width - 0.16) / 2)
      g.rotateY(Math.PI / 2)
      add(g, mat, 0, 0, 0)
    }
    slab([[-2.1, 0.38], [2.05, 0.38], [2.12, 0.62], [1.9, 0.82], [-1.95, 0.88], [-2.12, 0.8]], w, body)
    slab([[-1.62, 0.92], [1.05, 0.9], [0.35, 1.34], [-1.02, 1.34]], w - 0.26, dark)
    slab([[-0.95, 1.33], [0.25, 1.33], [0.2, 1.4], [-0.9, 1.4]], w - 0.34, body)
  } else if (kind === 'Truck') {
    add(new BoxGeometry(w, 2.5, l - 2), body, 0, 1.95, 1)
    add(new BoxGeometry(w - 0.1, 2, 1.8), dark, 0, 1.6, -l / 2 + 0.9)
    add(new BoxGeometry(w - 0.3, 0.3, l), dark, 0, 0.6, 0)
  } else {
    add(new BoxGeometry(0.26, 0.5, 1.5), body, 0, 0.75, 0)
    add(new BoxGeometry(0.46, 0.68, 0.34), dark, 0, 1.2, 0.1)
    add(new SphereGeometry(0.17, 14, 12), body, 0, 1.68, 0.02)
  }
  const back = l / 2 + 0.09
  const wheels = kind === 'Motorcycle' ? [[0, -0.75], [0, 0.75]] : [[-w / 2 + 0.12, -l * 0.31], [w / 2 - 0.12, -l * 0.31], [-w / 2 + 0.12, l * 0.3], [w / 2 - 0.12, l * 0.3]]
  const wheel = new CylinderGeometry(0.34, 0.34, kind === 'Motorcycle' ? 0.12 : 0.24, 20).rotateZ(Math.PI / 2)
  wheels.forEach(([x, z]) => add(wheel, dark, x, 0.34, z))
  const tails = kind === 'Motorcycle' ? [0] : [-w / 2 + 0.26, w / 2 - 0.26]
  const y = kind === 'Truck' ? 0.78 : kind === 'Car' ? 0.72 : 0.86
  car.flares = tails.map((x) => {
    add(new BoxGeometry(kind === 'Motorcycle' ? 0.14 : 0.36, 0.1, 0.05), lamp, x, y, back)
    const s = new Sprite(new SpriteMaterial({ map: glow, color: '#ff3020', blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false }))
    s.position.set(x, y, back + 0.1)
    car.add(s)
    return s
  })
  car.lamp = lamp
  return car
}

export default function road(world) {
  const gl = world.querySelector('.gl'), hud = world.querySelector('.hud'), g = hud.getContext('2d'), toy = world.querySelector('.toy'), gas = world.querySelector('.gas')
  const renderer = new WebGLRenderer({ canvas: gl, antialias: true })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.25
  const scene = new Scene()
  scene.background = new Color('#0b1218')
  scene.fog = new Fog('#0b1218', 26, 150)
  const camera = new PerspectiveCamera(46, 1, 0.1, 260)
  scene.add(new HemisphereLight('#7f97ad', '#141a18', 0.85))
  const beam = new SpotLight('#fff1d8', 520, 110, 0.52, 0.75, 1.55)
  beam.position.set(0, 1.1, 0)
  scene.add(beam, beam.target)

  const tarmac = new Mesh(new PlaneGeometry(LANE * 3 + 2.4, 320).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: '#2b3033', roughness: 0.72, metalness: 0.12 }))
  tarmac.position.z = -130
  const verge = new Mesh(new PlaneGeometry(240, 320).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: '#10201a', roughness: 1 }))
  verge.position.set(0, -0.06, -130)
  scene.add(tarmac, verge)

  const dummy = new Object3D()
  const paint = new MeshStandardMaterial({ color: '#f2f4ee', emissive: '#4a4d48', roughness: 0.6 })
  const dashes = new InstancedMesh(new BoxGeometry(0.14, 0.02, 3), paint, 60)
  const posts = new InstancedMesh(new BoxGeometry(0.1, 0.9, 0.1), new MeshStandardMaterial({ color: '#dfe6e2', emissive: '#59625c' }), 44)
  dashes.frustumCulled = posts.frustumCulled = false
  const edges = [-1, 1].map((s) => { const m = new Mesh(new BoxGeometry(0.16, 0.02, 320), paint); m.position.set(s * LANE * 1.5, 0.01, -130); return m })
  scene.add(dashes, posts, ...edges)

  const glow = glowMap()
  const cars = ['Car', 'Truck', 'Car', 'Motorcycle', 'Car', 'Car'].map((kind, i) => {
    const model = build(kind, glow)
    scene.add(model)
    return { kind, model, size: kinds[kind].size, lane: [0, 1, -1, 1, 0, -1][i], x: 0, z: 34 + i * 27, v: 60, base: 58 + ((i * 17) % 14), brake: 0, mood: 3 + i * 2.2 }
  })
  cars.forEach((c) => { c.x = c.lane * LANE })

  let w = 1, h = 1, dist = 0, speed = CRUISE, x = 0, wish = 0, press = false, alert = 0, hold = 0, bump = 0
  fit(hud, (a, b, r) => {
    w = a; h = b
    g.setTransform(r, 0, 0, r, 0, 0)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w < h ? 62 : 46
    // On wide screens the road sits right of the text; on phones it sits above it.
    if (w > 860) camera.setViewOffset(w, h, -w * 0.17, 0, w, h)
    else camera.setViewOffset(w, h, 0, h * 0.2, w, h)
    camera.updateProjectionMatrix()
  })

  const steer = (e) => {
    if (e.target === gas) return
    const b = gl.getBoundingClientRect(), mid = w > 860 ? 0.67 : 0.5
    wish = clamp(((e.clientX - b.left) / b.width - mid) / 0.3, -1, 1) * LANE * 1.15
  }
  toy.addEventListener('pointermove', steer)
  toy.addEventListener('pointerdown', (e) => { steer(e); if (e.pointerType === 'mouse' && e.target !== gas) push(true) })
  const push = (on) => { press = on; gas.classList.toggle('on', on) }
  gas.addEventListener('pointerdown', (e) => { e.preventDefault(); push(true) })
  ;['pointerup', 'pointercancel', 'blur'].forEach((n) => addEventListener(n, () => push(false)))
  gas.addEventListener('contextmenu', (e) => e.preventDefault())
  gas.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); push(true) }
    if (e.key === 'ArrowLeft') wish = clamp(wish - LANE, -LANE, LANE)
    if (e.key === 'ArrowRight') wish = clamp(wish + LANE, -LANE, LANE)
  })
  gas.addEventListener('keyup', () => push(false))

  const v = new Vector3()
  const outline = (c) => {
    const [cw, ch, cl] = c.size
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9
    for (const a of [-1, 1]) for (const y of [0, ch]) for (const z of [cl / 2, -cl / 2]) {
      v.set(c.x + (a * cw) / 2, y, -c.z + z).project(camera)
      if (v.z > 1) return null
      const px = ((v.x + 1) / 2) * w, py = ((1 - v.y) / 2) * h
      l = Math.min(l, px); r = Math.max(r, px); t = Math.min(t, py); b = Math.max(b, py)
    }
    return { l, t, r, b }
  }
  const text = (s, px, py, size, color, align = 'left', weight = 650) => {
    g.font = `${weight} ${size}px Onest, sans-serif`
    g.textAlign = align
    g.fillStyle = color
    g.fillText(s, px, py)
  }

  const job = loop((dt, now) => {
    speed = damp(speed, press ? TOP : CRUISE, press ? 0.55 : 1.1, dt)
    x = damp(x, wish, 2.6, dt)
    const mps = speed / 3.6
    dist += mps * dt
    bump = Math.max(0, bump - dt * 2.2)

    let lead = null
    for (const c of cars) {
      if ((c.mood -= dt) < 0) { c.mood = 5 + Math.random() * 7; c.brake = c.z < 90 ? 1.5 : 0 }
      c.brake = Math.max(0, c.brake - dt)
      let want = c.brake ? c.base * 0.55 : c.base
      for (const o of cars) if (o !== c && o.lane === c.lane && o.z > c.z && o.z - c.z < 15) want = Math.min(want, o.v - 3)
      c.v = damp(c.v, want, c.brake ? 2.2 : 0.8, dt)
      c.z += (c.v / 3.6 - mps) * dt
      if (c.z < -14 || c.z > 230) {
        c.lane = ((Math.random() * 3) | 0) - 1
        c.x = c.lane * LANE
        c.z = c.z < 0 ? Math.max(120, ...cars.map((o) => o.z + 24)) : 190
        c.v = c.base
      }
      const gap = c.z - c.size[2] / 2 - 1.2
      if (gap > -2 && Math.abs(c.x - x) < (c.size[0] + 1.7) / 2 && (!lead || c.z < lead.c.z)) lead = { c, gap }
    }
    let level = 0
    if (lead) {
      const closing = (speed - lead.c.v) / 3.6
      const ttc = closing > 0.4 ? lead.gap / closing : 99
      level = ttc < 1.7 || lead.gap < 5 ? 2 : ttc < 3.6 ? 1 : 0
      if (lead.gap < 0.6) { bump = 1; speed = Math.max(20, lead.c.v - 26); lead.c.z += 0.8 }
      lead.ttc = ttc
    }
    // Alerts stay up long enough to read.
    if (level >= alert) { alert = level; hold = 0.7 } else if ((hold -= dt) < 0) alert = level

    camera.position.set(x, EYE + Math.sin(now * 9) * 0.006 * (speed / 90), 0)
    camera.rotation.set(-0.035 + bump * 0.05 * Math.sin(now * 70), -(wish - x) * 0.022, -(wish - x) * 0.012)
    beam.position.x = x
    beam.target.position.set(x, 0.1, -34)
    for (let i = 0; i < 60; i++) {
      const row = i % 30
      dummy.position.set(i < 30 ? -LANE / 2 : LANE / 2, 0.01, 6 - row * 9 + (dist % 9))
      dummy.updateMatrix(); dashes.setMatrixAt(i, dummy.matrix)
    }
    for (let i = 0; i < 44; i++) {
      dummy.position.set((i < 22 ? -1 : 1) * (LANE * 1.5 + 1.3), 0.45, 6 - (i % 22) * 13 + (dist % 13))
      dummy.updateMatrix(); posts.setMatrixAt(i, dummy.matrix)
    }
    dashes.instanceMatrix.needsUpdate = posts.instanceMatrix.needsUpdate = true
    for (const c of cars) {
      c.model.position.set(c.x, 0, -c.z)
      const f = c.brake ? 1 : 0.42
      c.model.lamp.color.set(c.brake ? '#ff3a2a' : '#c41a12')
      c.model.flares.forEach((s) => s.scale.setScalar(lerp(0.5, 1.9, f)))
    }
    camera.updateMatrixWorld()
    renderer.render(scene, camera)

    /* What the app sees */
    g.clearRect(0, 0, w, h)
    const tone = [GREEN, AMBER, RED][alert]
    const lane = [-1, 1].map((s) => [[s * 1.55, -4.2], [s * 1.55, -60]].map(([a, z]) => { v.set(x + a, 0.03, z).project(camera); return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h] }))
    const fade = g.createLinearGradient(0, lane[0][1][1], 0, lane[0][0][1])
    fade.addColorStop(0, `${tone}00`); fade.addColorStop(1, `${tone}40`)
    g.fillStyle = fade
    g.beginPath(); g.moveTo(...lane[0][0]); g.lineTo(...lane[0][1]); g.lineTo(...lane[1][1]); g.lineTo(...lane[1][0]); g.fill()

    for (const c of [...cars].sort((a, b) => b.z - a.z)) {
      if (c.z < 6 || c.z > 105) continue
      const o = outline(c)
      if (!o || o.r < 0 || o.l > w) continue
      const mine = lead?.c === c, color = mine ? tone : '#7df58a', bw = o.r - o.l, k = Math.min(16, Math.max(5, bw * 0.24))
      g.globalAlpha = mine ? 1 : clamp(1.15 - c.z / 105, 0.25, 0.75)
      g.strokeStyle = color
      g.lineWidth = mine ? 3 : 1.75
      g.beginPath()
      for (const [a, b, sx, sy] of [[o.l, o.t, 1, 1], [o.r, o.t, -1, 1], [o.l, o.b, 1, -1], [o.r, o.b, -1, -1]]) { g.moveTo(a + sx * k, b); g.lineTo(a, b); g.lineTo(a, b + sy * k) }
      g.stroke()
      if (c.z < 70) text(`${c.kind}  ${Math.max(0, Math.round(c.z - c.size[2] / 2))} m`, o.l, o.t - 9, mine ? 16 : 13, color)
      g.globalAlpha = 1
    }

    const right = w - (w > 860 ? w * 0.044 : 20), top = w > 860 ? 118 : 104
    text(String(Math.round(speed)), right, top, w > 860 ? 62 : 42, '#eaf7ec', 'right', 700)
    text('km/h', right, top + 24, 15, '#b9d6be', 'right', 500)
    if (alert) {
      const msg = alert === 2 ? 'Brake!' : 'Closing in', mid = w > 860 ? w * 0.67 : w / 2, size = w > 860 ? 34 : 24
      g.font = `700 ${size}px Onest, sans-serif`
      const tw = g.measureText(msg).width + size * 1.7, y = w > 860 ? h * 0.17 : 92, bh = size * 1.9
      const beat = alert === 2 ? 1 + Math.sin(now * 16) * 0.02 : 1
      g.save()
      g.translate(mid, y)
      g.scale(beat, beat)
      g.fillStyle = tone
      g.beginPath(); g.roundRect(-tw / 2, -bh / 2, tw, bh, bh * 0.34); g.fill()
      text(msg, 0, size * 0.35, size, '#0a0f0c', 'center', 700)
      g.restore()
      if (alert === 2) { g.strokeStyle = RED; g.lineWidth = 10; g.globalAlpha = 0.5 + Math.sin(now * 16) * 0.3; g.strokeRect(5, 5, w - 10, h - 10); g.globalAlpha = 1 }
    }
  })
  return { active: (on) => { job.on = on; if (!on) push(false) } }
}
