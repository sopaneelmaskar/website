import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Shape, ExtrudeGeometry, InstancedMesh, Mesh, MeshPhysicalMaterial, MeshBasicMaterial,
  DirectionalLight, HemisphereLight, Object3D, TextureLoader, SRGBColorSpace, PMREMGenerator, Raycaster, Vector2, Vector3, Plane, PlaneGeometry, ShadowMaterial, PCFShadowMap, NeutralToneMapping,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { clamp, lerp, ease, still } from './lib.js'

const FLOOR = '#d9dedf'
const GAP = 1.24
const HALF = 0.5, BEVEL = 0.055
const RAISED = 0.2
// Where the seven apps sit among the blank tiles: [column, row], with 0,0 in the middle.
const SPOTS = [[0, 0], [-2, 0], [2, 0], [3, -1], [-1, -1], [1, -2], [4, -2]]
const SPOTS_NARROW = [[0, 0], [-1, -1], [1, 0], [0, -2], [-1, 1], [1, -2], [1, 2]]
const SIDES = ['#232227', '#3a4fd0', '#1b1b1b', '#1a6fe0', '#ffd08a', '#161f47', '#86a748']

const squircle = () => {
  const shape = new Shape(), n = 2 / 4.6, steps = 48
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
    const x = Math.sign(c) * Math.abs(c) ** n * HALF, y = Math.sign(s) * Math.abs(s) ** n * HALF
    i ? shape.lineTo(x, y) : shape.moveTo(x, y)
  }
  const g = new ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelSize: BEVEL, bevelThickness: BEVEL, bevelSegments: 3, curveSegments: 1 })
  g.rotateX(-Math.PI / 2)
  g.translate(0, -0.34 - BEVEL, 0) // the top face sits at y = 0
  return g
}

export default function hero(canvas, tag, apps, { icon, go }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  scene.background = new Color(FLOOR)
  scene.fog = new Fog(FLOOR, 10, 22)
  scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.42
  const camera = new PerspectiveCamera(30, 1, 0.1, 80)

  const sun = new DirectionalLight('#fff4e2', 2.1)
  sun.position.set(-6, 9, 3)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 30 })
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.03
  scene.add(sun, new HemisphereLight('#ffffff', '#9fadb1', 0.55))

  const floor = new Mesh(new PlaneGeometry(80, 60).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.2, fog: true }))
  floor.position.y = -0.42
  floor.receiveShadow = true
  scene.add(floor)

  const geo = squircle()
  const small = innerWidth < 700, spots = small ? SPOTS_NARROW : SPOTS
  const cols = small ? 11 : 21, rows = 15
  const blank = new InstancedMesh(geo, new MeshPhysicalMaterial({ color: '#c3cbcd', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 }), cols * rows - spots.length)
  blank.castShadow = blank.receiveShadow = true
  blank.frustumCulled = false
  scene.add(blank)

  const loader = new TextureLoader()
  const tiles = [], faces = []
  let n = 0
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const col = c - (cols - 1) / 2, row = r - 9
    const app = spots.findIndex(([a, b]) => a === col && b === row)
    const t = { x: col * GAP, z: row * GAP, y: 0, v: 0, tx: 0, tz: 0, app, s: still ? 1 : 0, sv: 0, wait: 0 }
    if (app >= 0) {
      const map = loader.load(apps[app].icon)
      map.colorSpace = SRGBColorSpace
      map.anisotropy = 8
      const k = 1 / (2 * (HALF + BEVEL * 0.2))
      map.repeat.set(k, k)
      map.offset.set(0.5, 0.5)
      const face = new MeshPhysicalMaterial({ map, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.6 })
      faces.push(face)
      const side = new MeshPhysicalMaterial({ color: SIDES[app], roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25 })
      t.mesh = new Mesh(geo, [face, side])
      t.mesh.castShadow = t.mesh.receiveShadow = true
      t.mesh.userData.tile = t
      scene.add(t.mesh)
    }
    t.wait = Math.hypot(t.x, t.z - 1) * 0.05 + (app >= 0 ? 0.3 + app * 0.05 : 0)
    tiles.push(t)
  }
  const appTiles = tiles.filter((t) => t.mesh).sort((a, b) => a.app - b.app)

  const text = canvas.parentElement.querySelector('.hero-text')
  let w = 1, h = 1, p = 0, low = 0
  const size = () => {
    w = canvas.clientWidth; h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.75 : 2))
    renderer.setSize(w, h, false)
    low = clamp(((text.offsetTop + text.offsetHeight) / h - 0.6) * 0.6, 0, 0.07)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  new ResizeObserver(size).observe(canvas)
  size()

  /* Pointer: the tiles rise towards it, and a press sends out a ring. */
  const ray = new Raycaster(), mouse = new Vector2(9, 9), ground = new Plane(new Vector3(0, 1, 0), 0), spot = new Vector3(99, 0, 99)
  const rings = []
  let inside = false, hover = null
  const move = (e) => {
    const b = canvas.getBoundingClientRect()
    mouse.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1)
    inside = e.pointerType !== 'touch'
  }
  const pick = () => {
    ray.setFromCamera(mouse, camera)
    return ray.intersectObjects(appTiles.map((t) => t.mesh))[0]?.object.userData.tile ?? null
  }
  addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => { inside = false })
  canvas.addEventListener('click', (e) => {
    move(e)
    const hit = pick()
    if (ray.ray.intersectPlane(ground, spot)) rings.push({ x: spot.x, z: spot.z, t: 0 })
    if (hit) setTimeout(() => go(apps[hit.app].slug), 260)
  })

  const dummy = new Object3D(), look = new Vector3(), v = new Vector3()
  let time = 0, prev = performance.now()
  const draw = () => {
    const now = performance.now(), dt = Math.min(0.04, (now - prev) / 1000)
    prev = now
    time += dt

    // Camera: from a low view across the field to straight above the first app.
    const k = ease(clamp(p * 1.0)), fov = Math.tan((camera.fov * Math.PI) / 360)
    const narrow = clamp((1.25 - w / h) / 0.8)
    const el = lerp(lerp(0.44, 0.62, narrow), Math.PI / 2, k)
    const far = h / (icon / (2 * (HALF + BEVEL))) / (2 * fov) // the tile is then exactly as big as the launch icon
    const dist = lerp(lerp(10.4, 13.5, narrow), far + RAISED, k)
    look.set(lerp(lerp(0.45, 0, narrow), 0, k), 0, lerp(lerp(-1.95, -2.9, narrow), 0, k))
    const sway = still ? 0 : (inside ? mouse.x * 0.05 : Math.sin(time * 0.3) * 0.03) * (1 - k)
    camera.up.set(0, Math.cos(el), -Math.sin(el))
    camera.position.set(look.x + Math.sin(sway) * dist * Math.cos(el), Math.sin(el) * dist, look.z + Math.cos(sway) * Math.cos(el) * dist)
    camera.lookAt(look)
    // Shift the picture down so the field starts below the headline.
    camera.setViewOffset(w, h, 0, -h * (lerp(0.2, 0.17, narrow) + low) * (1 - k), w, h)
    scene.fog.near = lerp(dist * 0.98, 60, k)
    scene.fog.far = lerp(dist * 1.36, 90, k)

    let px = 99, pz = 99
    if (inside && k < 0.95) {
      ray.setFromCamera(mouse, camera)
      if (ray.ray.intersectPlane(ground, spot)) { px = spot.x; pz = spot.z }
      hover = pick()
    } else hover = null
    canvas.style.cursor = hover ? 'pointer' : ''

    for (let i = rings.length; i--;) if ((rings[i].t += dt) > 2.2) rings.splice(i, 1)
    const calm = 1 - k
    // Seen from straight above, reflections would wash the icons out.
    for (const f of faces) { f.clearcoat = 0.7 * calm; f.envMapIntensity = 0.6 - 0.45 * k; f.roughness = 0.38 + 0.5 * k }
    let i = 0
    for (const t of tiles) {
      const dx = t.x - px, dz = t.z - pz, d2 = dx * dx + dz * dz
      let goal = t.mesh ? RAISED : 0
      let ax = 0, az = 0
      if (!still) goal += Math.sin(time * 0.8 + t.x * 0.55 + t.z * 0.4) * 0.05 * calm
      const lift = Math.exp(-d2 / 3.4) * 0.62 * calm
      goal += lift
      if (d2 < 30) { ax = -dz * lift * 0.2; az = dx * lift * 0.2 }
      if (hover === t) goal += 0.28
      for (const q of rings) {
        const d = Math.hypot(t.x - q.x, t.z - q.z) - q.t * 8
        goal += Math.exp(-d * d * 1.4) * 0.85 * (1 - q.t / 2.2)
      }
      // Tiles pop up from the middle outwards, like icons on a home screen.
      if (still) t.y = goal
      else if (time > t.wait) {
        t.sv += ((1 - t.s) * 190 - t.sv * 17) * dt
        t.s += t.sv * dt
        t.v += ((goal - t.y) * 120 - t.v * 15) * dt
        t.y += t.v * dt
      }
      const s = Math.max(0.001, t.s)
      t.tx = lerp(t.tx, ax, 0.12); t.tz = lerp(t.tz, az, 0.12)
      if (t.mesh) { t.mesh.position.set(t.x, t.y, t.z); t.mesh.rotation.set(t.tx, 0, t.tz); t.mesh.scale.setScalar(s) } else {
        dummy.position.set(t.x, t.y, t.z)
        dummy.rotation.set(t.tx, 0, t.tz)
        dummy.scale.setScalar(s)
        dummy.updateMatrix()
        blank.setMatrixAt(i++, dummy.matrix)
      }
    }
    blank.instanceMatrix.needsUpdate = true

    if (hover) {
      v.set(hover.x, hover.y + 0.3, hover.z - 0.7).project(camera)
      tag.textContent = apps[hover.app].name
      tag.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -100%)`
    }
    tag.style.opacity = hover ? 1 : 0
    renderer.render(scene, camera)
  }
  return { draw, scroll: (a) => { p = a } }
}
