// Aparelho urinário em vista anterior. Modelos didáticos, sem escala de volume nem de tempo.
import * as T from 'three'
import { vec, group, material, mesh, oval, cyl } from '../../objetos.js'
const { sin, cos, sqrt, exp, pow, abs, max, min, PI: pi } = Math
const { w, h } = window.config
const wide = w > h
const renderer = new T.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
})
renderer.setSize(w, h)
renderer.outputColorSpace = T.SRGBColorSpace
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(33, w / h, 0.035, 47)
let seed = 133
const random = () => (seed = (Math.imul(1103515245, seed) + 12345) >>> 0) / 4294967296
const clamp = (t) => min(1, max(0, t))
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const lerp = (a, b, k) => a + (b - a) * k
function picture(n, paint) {
  const el = document.createElement('canvas')
  el.width = el.height = n
  paint(el.getContext('2d'), n)
  const map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
scene.background = picture(1024, (p, n) => {
  const sky = p.createRadialGradient(n * 0.49, n * 0.42, n * 0.042, n * 0.46, n * 0.52, n * 0.74)
  sky.addColorStop(0, '#307891')
  sky.addColorStop(0.58, '#124257')
  sky.addColorStop(1, '#051625')
  p.fillStyle = sky
  p.fillRect(0, 0, n, n)
  for (let i = 0; i < 95; i++) {
    const x = random() * n,
      y = random() * n,
      a = random(),
      radius = 2 + 30 * pow(random(), 3)
    const circle = p.createRadialGradient(x, y, 0, x, y, radius)
    circle.addColorStop(0, 'rgba(139,243,245,' + (0.035 + a * 0.093) + ')')
    circle.addColorStop(1, 'rgba(78,185,190,0)')
    p.fillStyle = circle
    p.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
  }
})
const flesh = picture(512, (p, n) => {
  p.fillStyle = '#fff1ef'
  p.fillRect(0, 0, n, n)
  for (let i = 0; i < 3800; i++) {
    p.fillStyle = i % 2 ? 'rgba(184,88,61,.042)' : 'rgba(255,255,235,.09)'
    p.beginPath()
    p.arc(random() * n, random() * n, 0.6 + pow(random(), 2) * 8, 0, 2 * pi)
    p.fill()
  }
  for (let i = 0; i < 700; i++) {
    const x = random() * n,
      y = random() * n
    p.beginPath()
    p.moveTo(x, y)
    p.bezierCurveTo(x + 8, y - 42, x + 28, y + 32, x + 70, y - 20)
    p.strokeStyle = i % 2 ? 'rgba(255,255,231,.11)' : 'rgba(162,50,39,.04)'
    p.lineWidth = 0.65 + 1.5 * random()
    p.stroke()
  }
})
scene.add(new T.HemisphereLight(0xffecdb, 0x89c3e7, 1.05))
for (const [x, y, z, tint, power] of [
  [-5, 6, 6, 0xfff3e5, 2.55],
  [5, 1, 3, 0xffcab1, 0.84],
  [2, 3, -4, 0x96ecff, 2.66],
  [-4, -2, -2, 0xffcd7b, 1.75],
]) {
  let sun = new T.DirectionalLight(tint, power)
  sun.position.set(x, y, z)
  scene.add(sun)
}
const tissue = (color, rough = 0.49, props = {}) =>
  material(color, rough, 0.018, { side: T.DoubleSide, map: flesh, bumpMap: flesh, bumpScale: 0.028, ...props })
const renal = tissue(0xb53b33, 0.335),
  artery = material(0xdf3f31, 0.39),
  vein = material(0x3279ad, 0.36)
const tube = tissue(0xffb087, 0.355),
  mucosa = tissue(0xce5c4b, 0.54),
  edge = tissue(0xffca95, 0.54),
  wall = tissue(0xef8265, 0.46)
const lining = tissue(0xffae86, 0.44),
  fibres = tissue(0xdb7059, 0.57)
const amber = picture(512, (p, n) => {
  const grd = p.createRadialGradient(245, 60, 37, 260, 52, 482)
  grd.addColorStop(0, '#ffdc56')
  grd.addColorStop(0.5, '#ffb12e')
  grd.addColorStop(0.83, '#dc6011')
  grd.addColorStop(1, '#b33c04')
  p.fillStyle = grd
  p.fillRect(0, 0, n, n)
  for (let i = 0; i < 90; i++) {
    const x = random() * n,
      y = random() * n,
      r = random() * 42 + 1
    const g = p.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, '#fff4aa10')
    g.addColorStop(1, '#ffa00000')
    p.fillStyle = g
    p.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
})
amber.wrapS = amber.wrapT = T.ClampToEdgeWrapping
const honey = material(0xffdf78, 0.238, 0.04, {
  map: amber,
  side: T.DoubleSide,
  emissive: 0xf26600,
  emissiveIntensity: 0.09,
})
const surface = material(0xffdc53, 0.19, 0.05, { side: T.DoubleSide, emissive: 0xffce32, emissiveIntensity: 0.42 })
const glow = new T.MeshBasicMaterial({ color: 0xffef93 })
const signal = new T.MeshBasicMaterial({ color: 0x86ffe9 })
const root = group(scene)
function panel(parent, mat, n, m) {
  const shape = new T.BufferGeometry()
  const points = new T.BufferAttribute(new Float32Array((n + 1) * (m + 1) * 3), 3)
  const uv = [],
    idx = []
  for (let y = 0; y <= m; y++)
    for (let x = 0; x <= n; x++) {
      uv.push(x / n, y / m)
      if (x < n && y < m) {
        const a = y * (n + 1) + x,
          b = a + n + 1
        idx.push(a, a + 1, b, b, a + 1, b + 1)
      }
    }
  shape.setAttribute('position', points)
  shape.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  shape.setIndex(idx)
  const model = mesh(parent, shape, mat)
  model.frustumCulled = false
  function set(fn) {
    for (let y = 0, k = 0; y <= m; y++) for (let x = 0; x <= n; x++, k++) points.setXYZ(k, ...fn(x / n, y / m))
    points.needsUpdate = true
    shape.computeVertexNormals()
  }
  return { model, set }
}
function pipe(g, m, path, r, n = 42, segments = 12) {
  const curve = new T.CatmullRomCurve3(path.map((v) => vec(...v)))
  const model = mesh(g, new T.TubeGeometry(curve, n, r, segments, false), m)
  return { curve, model }
}
function halo(g, color) {
  const tex = picture(96, (p, n) => {
    const grad = p.createRadialGradient(48, 48, 0, 48, 48, 48)
    grad.addColorStop(0, '#fff')
    grad.addColorStop(0.21, '#ffffffaa')
    grad.addColorStop(1, '#ffffff00')
    p.fillStyle = grad
    p.fillRect(0, 0, n, n)
  })
  const sprite = new T.Sprite(
    new T.SpriteMaterial({ map: tex, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
  )
  g.add(sprite)
  sprite.scale.setScalar(0.27)
  return sprite
}
const anatomy = group(root)
const kidneySet = group(anatomy)
const ureters = []
for (const sign of [-1, 1]) {
  const yc = 1.23 + sign * 0.102
  const g = group(kidneySet, sign * 0.969, yc, -0.086)
  g.rotation.z = sign * 0.19
  function coord(u, v, d = 0.0) {
    const b = (v - 0.5) * pi,
      a = u * pi * 2
    const y = sin(b),
      u0 = cos(b) * cos(a),
      z = cos(b) * sin(a)
    const indent = exp(-((y + 0.025) ** 2) * 8) * max(0, -u0 * sign) ** 2 * 0.31
    const w = 1 + 0.022 * sin(5 * b + 1.1) * sin(3 * a) + 0.013 * cos(13 * b) * sin(4 * a)
    return [
      u0 * (0.486 + d) * w + sign * (0.051 - y * y * 0.127 + indent),
      y * (0.789 + d),
      z * (0.43 + d) * (w - 0.103 * indent),
    ]
  }
  const o = panel(g, renal, 88, 60)
  o.set(coord)
  for (let j = 0; j < 5; j++) {
    const a = 0.105 + 0.065 * j
    const path = []
    for (let i = 0; i <= 10; i++)
      path.push(coord(0.25 + (j - 2) * 0.032 + 0.026 * sin(i * 0.39 + j * 3), a + 0.029 * i, -0.002))
    pipe(g, tissue(j % 2 ? 0x9b312e : 0xab3432, 0.45), path, 0.004, 22, 6)
  }
  oval(g, tube, -sign * 0.224, -0.033, -0.031, 0.136, 0.19, 0.135)
  const dy0 = yc + 0.036
  for (const [mat, y0, z0, r] of [
    [artery, 0.075, -0.193, 0.073],
    [vein, -0.04, 0.14, 0.08],
  ]) {
    pipe(
      kidneySet,
      mat,
      [
        [0, dy0 + y0 - 0.12, z0],
        [sign * 0.24, dy0 + y0 - 0.04, z0],
        [sign * 0.45, dy0 + y0 + 0.025, z0],
        [sign * 0.74, dy0 + y0 + 0.04, z0 * 0.7],
      ],
      r,
    )
  }
  const path = [
    [sign * 0.758, yc - 0.11, -0.051],
    [sign * 0.654, yc - 0.267, 0.009],
    [sign * 0.644, 0.55, 0.03],
    [sign * 0.593, 0.15, 0.06],
    [sign * 0.564, -0.362, 0.09],
    [sign * 0.605, -0.9, -0.205],
    [sign * 0.509, -1.28, -0.32],
    [sign * 0.307, -1.47, -0.177],
  ]
  const { curve } = pipe(anatomy, tube, path, 0.049, 78, 18)
  const pulse = group(anatomy)
  oval(
    pulse,
    material(0xffcd59, 0.35, 0.015, { emissive: 0xff8214, emissiveIntensity: 0.24 }),
    0,
    0,
    0,
    0.058,
    0.124,
    0.058,
  )
  halo(pulse, 0xffbe48)
  ureters.push({ sign, pulse, curve })
}
for (const [side, mat] of [
  [1, artery],
  [-1, vein],
]) {
  pipe(
    kidneySet,
    mat,
    [
      [side * 0.114, 2.6, -0.184],
      [side * 0.098, 1.34, -0.18],
      [side * 0.111, 0.53, -0.16],
      [side * 0.084, 0.016, -0.114],
    ],
    0.104,
  )
  for (const j of [-1, 1]) {
    pipe(
      kidneySet,
      mat,
      [
        [side * 0.084, 0.024, -0.114],
        [j * 0.225, -0.2, -0.25 + side * 0.095],
        [j * 0.47, -0.4, -0.345 + side * 0.1],
        [j * 0.9, -0.64, -0.508 + side * 0.102],
      ],
      0.071,
    )
  }
}
const anatomyBottom = -2.14
const bladder = group(root, 0, anatomyBottom, 0.117)
const funnel = group(bladder)
const neck = mesh(funnel, new T.CylinderGeometry(0.173, 0.114, 0.679, 42, 10), wall, 0, -0.319, 0.0)
const ring = mesh(funnel, new T.TorusGeometry(0.128, 0.042, 16, 52), fibres, 0, -0.193, 0.0)
ring.rotation.x = pi * 0.5
const body = group(bladder)
const shell = panel(body, wall, 84, 54),
  inside = panel(body, mucosa, 64, 52)
const trim = [-1, 1].map((sign) => ({
  sign,
  outer: panel(body, edge, 6, 70),
  layer: panel(body, wall, 4, 70),
  inner: panel(body, lining, 5, 70),
}))
const liquid = panel(body, honey, 62, 28),
  top = panel(body, surface, 62, 8)
const spine = panel(body, lining, 8, 42)
const bright = panel(body, surface, 8, 40)
const meniscus = panel(body, glow, 55, 2)
const outside = group(body)
const vessel = tissue(0xb03a34, 0.37)
const venous = tissue(0x934559, 0.4)
const veins = []
// Vasos superficiais e suas ramificações acompanham a expansão do músculo.
for (const sign of [-1, 1]) {
  for (let index = 0; index < 3; index++) {
    const phase = 0.26 + index * 1.57 + sign * 0.128
    const x0 = 1.5 + sign * (0.083 + 0.128 * index)
    const x1 = x0 + sign * (0.06 + 0.02 * index)
    const mat = index === 1 ? venous : vessel
    const xAt = (y) =>
      lerp(x0, x1, y) + 0.037 * sin(y * 6 + phase) + 0.009 * sin(y * 21 + phase) + 0.0031 * cos(y * 41 + phase)
    const rootLine = panel(outside, mat, 6, 54)
    veins.push({ f: rootLine, begin: 0.013, dist: 0.72 + 0.04 * index, phase, xAt, size: 0.013 })
    for (const j of [-1, 1, 2]) {
      const a = j === -1 ? 0.23 : j === 1 ? 0.46 : 0.65
      const sign0 = j < 0 ? -1 : 1
      const branch = panel(outside, mat, 5, 24)
      const xStart = xAt(a)
      const fn = (u) => xStart + sign0 * sign * (u * 0.08 + 0.012 * sin(u * 8) + 0.006 * sin(u * 19))
      veins.push({
        f: branch,
        begin: 0.013 + (0.72 + 0.04 * index) * a,
        dist: 0.221,
        phase,
        xAt: fn,
        size: 0.0058,
      })
    }
  }
}
const folds = []
for (let i = 0; i < 19; i++)
  folds.push({
    f: panel(body, tissue(i % 2 ? 0xe37d62 : 0xd76551, 0.58), 5, 40),
    a: (i + 0.5) / 19,
    phase: i * 3.8,
  })
const nerves = group(bladder),
  pulses = []
for (let side of [-1, 1]) {
  const path = [
    [side * 0.779, 0.785, 0.028],
    [side * 0.887, 0.997, 0.05],
    [side * 0.98, 1.3, 0.031],
    [side * 1.08, 1.56, -0.1],
    [side * 1.03, 1.99, -0.17],
    [side * 0.8, 2.32, -0.245],
    [side * 0.74, 2.83, -0.42],
  ]
  const { curve } = pipe(
    nerves,
    material(0x3eccc5, 0.37, 0.04, { emissive: 0x075454, emissiveIntensity: 0.74 }),
    path,
    0.019,
  )
  for (let i = 0; i < 3; i++) {
    const f = group(nerves)
    oval(f, signal, 0, 0, 0, 0.048, 0.09, 0.048)
    halo(f, 0x3cebe0)
    pulses.push({ curve, f, phase: i / 3 + 0.036 * side })
  }
}
const drops = []
for (let i = 0; i < 12; i++) drops.push(oval(body, glow, 0, 0, 0, 0.01))
const up = vec(0, 1, 0)
function run(o, path, q) {
  o.position.copy(path.getPointAt(q))
  o.quaternion.setFromUnitVectors(up, path.getTangentAt(q))
}
function update(t, amount, slice, drain, impulse) {
  const high = 0.82 + amount * 0.712
  const broad = 0.669 + 0.164 * amount
  const radius = (v) =>
    broad * (0.093 * exp(-v * 22) + pow(max(0.0001, 4 * v * (1 - v)), 0.48) * (0.692 + 0.324 * smooth(v * 2.98)))
  const depth = 0.152 - 0.066 * amount
  const liquidLevel = 0.171 + amount * 0.683
  function point(v, u, d = 0) {
    const angle = pi * u
    const r = max(0.035, radius(v) - d)
    const rip = (d > 0 ? 0.023 : 0.009) * (1 - amount * 0.72) * sin(angle * 13 + v * 4) * sin(pi * v)
    return [
      cos(angle) * (r + rip),
      v * high - 0.011 * sin(angle * 3) * v * (1 - v),
      -sin(angle) * (0.814 * r + rip),
    ]
  }
  shell.set((x, y) => point(y, x * (slice ? 1 : 2)))
  inside.set((x, y) => point(0.018 + y * 0.975, x, depth))
  inside.model.visible = slice
  outside.visible = !slice
  if (outside.visible)
    for (const line of veins) {
      line.f.set((x, y) => {
        const v = line.begin + y * line.dist,
          a = line.xAt(y)
        const size = (0.015 + 0.985 * pow(1 - y, 0.76)) * line.size
        return point(v, a + ((x - 0.5) * size) / (radius(v) * 1.8 + 0.066), -0.0007 - size * sin(x * pi) * 0.39)
      })
    }
  for (const { a, f, phase } of folds) {
    f.model.visible = slice
    if (slice)
      f.set((x, y) => {
        const v = 0.18 + y * 0.786
        const k = sin(y * pi) * (0.28 + 0.72 * (1 - amount))
        return point(
          v,
          a + (x - 0.5) * 0.048 + 0.014 * sin(4 * v + phase) + 0.004 * sin(29 * v + phase),
          depth + k * pow(sin(pi * x), 2) * 0.046,
        )
      })
  }
  for (const { sign, outer, layer, inner } of trim) {
    for (const [m, a, b] of [
      [outer, 0, 0.37],
      [layer, 0.37, 0.69],
      [inner, 0.69, 1],
    ]) {
      m.model.visible = slice
      m.set((x, y) => {
        const d = lerp(a, b, x)
        const r = radius(y * 0.996 + 0.003)
        const v = 0.003 + 0.996 * y
        return [sign * max(0.028, r - depth * d), v * high, 0.016 + 0.028 * sin(pi * d)]
      })
    }
  }
  liquid.model.visible = top.model.visible = meniscus.model.visible = slice
  const level = (x) => liquidLevel + 0.007 * sin(t * 2.6 + x * 6) * sin(pi * x)
  liquid.set((x, y) => {
    const v = 0.033 + (level(x) - 0.033) * y
    const radiusX = max(0.03, radius(v) - depth + 0.002)
    return [(2 * x - 1) * radiusX, v * high, 0.009 + 0.079 * sin(pi * x) * (0.4 + 0.6 * sin(pi * y))]
  })
  top.set((x, y) => {
    const v = level(x)
    return [
      (2 * x - 1) * (radius(v) - depth + 0.003),
      v * high + 0.018 * (1 - y) * sin(pi * x),
      0.048 - 0.146 * y * sin(pi * x),
    ]
  })
  meniscus.set((x, y) => {
    const v = level(x)
    return [
      (2 * x - 1) * (radius(v) - depth + 0.004),
      v * high + 0.0085 * y + 0.002 * sin(x * pi),
      0.075 - 0.009 * y,
    ]
  })
  for (let i = 0; i < drops.length; i++) {
    const f = drops[i],
      x = (i * 0.61803 + 0.27) % 1,
      y = (i * 0.27 + t * (0.04 + 0.01 * (i % 3))) % 1
    const v = 0.075 + y * (liquidLevel - 0.086)
    f.visible = slice
    f.position.set((x - 0.5) * 1.62 * (radius(v) - depth), v * high, 0.098)
    f.scale.setScalar(0.007 * sqrt(sin(pi * y)) * (1 + (i % 4) * 0.25))
  }
  ring.scale.setScalar(0.905 + drain * 0.27)
  spine.model.visible = slice
  spine.set((x, y) => [(2 * x - 1) * (0.017 + y * 0.025 + 0.032 * drain), -0.649 + y * 0.705, 0.124 + 0.056 * y])
  bright.model.visible = slice && drain > 0.002
  bright.set((x, y) => [(2 * x - 1) * 0.052 * drain, -0.677 + y * 0.737, 0.16 + 0.036 * y])
  nerves.visible = impulse
  for (const { curve, f, phase } of pulses) if (impulse) run(f, curve, (t * 0.48 + phase) % 1)
  for (const { sign, pulse, curve } of ureters) run(pulse, curve, (t * 0.278 + (sign < 0 ? 0.56 : 0)) % 1)
}
window.draw = (t) => {
  const shot = min(5, Math.floor(t / 4)),
    u = clamp((t - shot * 4) * 0.25),
    k = smooth(u)
  let x = 0,
    y = -0.08,
    zoom = 0,
    yaw = 0.1
  anatomy.visible = shot < 2
  let amount = 0.74,
    drain = 0
  if (shot === 0) {
    zoom = lerp(6.73, 5.79, k)
    yaw = lerp(-0.17, 0.123, k)
    y = lerp(0.12, 0.01, k)
  } else if (shot === 1) {
    zoom = lerp(2.89, 3.77, k)
    y = lerp(1.26, -1.57, smooth(u * 0.96))
    x = lerp(0.53, 0, k)
    yaw = lerp(0.18, -0.12, u)
    for (const { sign, pulse, curve } of ureters) run(pulse, curve, sign === 1 ? u : (u + 0.53) % 1)
  } else {
    x = 0
    y = anatomyBottom + 0.536
    if (shot === 2) {
      amount = 0.06 + 0.865 * k
      zoom = lerp(3.22, 3.76, k)
      yaw = lerp(-0.133, 0.076, k)
    }
    if (shot === 3) {
      amount = 0.56 + 0.11 * k
      zoom = lerp(4.97, 4.46, k)
      y += 0.465
      yaw = 0.1 * sin(4 * u)
    }
    if (shot === 4) {
      amount = 0.923 - 0.841 * smooth((u - 0.15) / 0.83)
      zoom = lerp(3.88, 3.26, u)
      y -= 0.115
      drain = smooth(u * 5) * (1 - smooth((u - 0.865) * 7.4))
      yaw = lerp(0.131, -0.08, k)
    }
    if (shot === 5) {
      amount = 0.36 + 0.423 * k
      zoom = lerp(3.95, 3.33, k)
      y += 0.03
      yaw = lerp(-0.686, 0.65, k)
    }
  }
  update(t, amount, shot >= 2 && shot < 5, drain, shot === 3)
  const distance = (zoom / (2 * Math.tan((33 * pi) / 360))) * (wide ? (shot < 2 ? 0.935 : 0.77) : 1)
  camera.position.set(x + distance * sin(yaw), y + 0.055 * distance, distance * cos(yaw) + 0.1)
  camera.lookAt(x, y, 0.1)
  camera.updateProjectionMatrix()
  renderer.render(scene, camera)
  return renderer.domElement
}
