// Peças originais para o Estúdio. Unidades normalizadas e origem no centro da peça.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const { PI, sin, cos, sqrt, max, min, abs, exp } = Math
export const vec = (...a) => new T.Vector3(...a)
export function material(color, roughness = 0.47, metalness = 0.025, params = {}) {
  return new T.MeshStandardMaterial({ color, roughness, metalness, ...params })
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
export function mesh(parent, geo, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, m.isMaterial ? m : material(m))
  o.castShadow = true
  o.receiveShadow = true
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
export function cube(g, m, x, y, z, w, h, d, r = 0.048) {
  return mesh(g, new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z)
}
export function oval(g, m, x, y, z, w, h = w, d = w) {
  const o = mesh(g, new T.SphereGeometry(1, 28, 18), m, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function cyl(g, m, x, y, z, r, h, r2 = r) {
  return mesh(g, new T.CylinderGeometry(r, r2, h, 44), m, x, y, z)
}
export function stroke(g, m, pts, r = 0.036, n = 24) {
  const curve = new T.CatmullRomCurve3(
    pts.map((p) => vec(...p)),
    false,
    'centripetal',
  )
  return mesh(g, new T.TubeGeometry(curve, n, r, 10, false), m)
}
const frost = 0xfaf1d9,
  chrome = () => material(0x99b4c5, 0.26, 0.52)
export function grid(g, m, nx, ny, f) {
  const geo = new T.PlaneGeometry(1, 1, nx, ny)
  const a = geo.attributes.position
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const p = f(i / nx, j / ny)
      a.setXYZ(j * (nx + 1) + i, ...p)
    }
  geo.computeVertexNormals()
  return mesh(g, geo, m)
}
function noise(n = 450) {
  const c = document.createElement('canvas')
  c.width = c.height = n
  const g = c.getContext('2d')
  let seed = 103274
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  g.fillStyle = '#babab9'
  g.fillRect(0, 0, n, n)
  for (let y = -2; y < n + 4; y += 4)
    for (let x = -2; x < n + 4; x += 4) {
      const a = x + rand() * 3,
        b = y + rand() * 3,
        j = rand() * 1.6 - 0.8
      const k = 115 + Math.floor(40 * rand())
      g.lineCap = 'round'
      g.lineWidth = 3.6
      g.strokeStyle = 'rgb(' + k + ',' + k + ',' + k + ')'
      g.beginPath()
      g.moveTo(a, b)
      g.quadraticCurveTo(a + j - 1, b - 5, a + 2, b - 1)
      g.stroke()
      const l = 210 + Math.floor(45 * rand())
      g.strokeStyle = 'rgb(' + l + ',' + l + ',' + l + ')'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(a + 0.4, b - 0.2)
      g.quadraticCurveTo(a + j - 0.5, b - 4.2, a + 2, b - 1.5)
      g.stroke()
    }
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(1.35, 2.45)
  map.anisotropy = 4
  return map
}
let boucle
export function cotton(col) {
  boucle ??= noise()
  return new T.MeshPhysicalMaterial({
    color: col,
    roughness: 0.95,
    sheen: 0.14,
    sheenColor: 0xffdbc4,
    side: T.DoubleSide,
    map: boucle,
    bumpMap: boucle,
    bumpScale: 0.017,
  })
}
export function rail(g, m = chrome(), width = 2.16) {
  cyl(g, m, 0, 0, 0, 0.044, width).rotation.z = PI / 2
  for (const k of [-1, 1]) {
    const x = k * (width * 0.5 - 0.061)
    cyl(g, m, x, 0, -0.131, 0.058, 0.284).rotation.x = PI / 2
    cyl(g, m, x, 0, -0.276, 0.133, 0.058).rotation.x = PI / 2
    cyl(g, 0x38445b, x, 0, -0.308, 0.12, 0.017).rotation.x = PI / 2
    oval(g, m, x, 0, 0.004, 0.073)
    cyl(g, 0xe5b66c, x, 0, -0.213, 0.064, 0.063).rotation.x = PI / 2
  }
}
// Dois panos de comprimentos diferentes unidos por uma dobra sobre a barra.
export function towel(g, col, rod = false) {
  const outer = cotton(col),
    inner = cotton(new T.Color(col).multiplyScalar(0.7))
  const white = cotton(0xffecc5),
    hem = cotton(new T.Color(col).multiplyScalar(0.82))
  if (rod) rail(group(g, 0, 0.924, 0))
  const scallop = (u) => sin(u * 21.2 + 0.38) + 0.27 * sin(52 * u + 2.9) + 0.2 * sin(35 * u)
  function point(u, v, k = 1, extra = 0) {
    const l = k === 1 ? 1.92 : 1.78
    const a = (u - 0.5) * 1.325
    const wave = scallop(u) * (1 - exp(-v * 8))
    return [
      a * (1 + 0.042 * v) + 0.013 * sin(5 * v + 0.28) * v,
      0.921 - l * v + v * v * (0.017 * sin(12 * u) + 0.023 * scallop(u) + 0.029 * a) + 0.01 * v * sin(7 * v),
      k * (0.073 + extra + 0.033 * v) + 0.047 * wave + 0.01 * sin(9 * v + 18 * u),
    ]
  }
  for (const k of [-1, 1]) {
    grid(g, k === 1 ? outer : inner, 98, 36, (u, v) => point(u, v, k))
    for (const [start, end, m] of [
      [0.804, 0.87, hem],
      [0.81, 0.82, white],
      [0.844, 0.86, white],
      [0.978, 0.998, hem],
    ]) {
      grid(g, m, 98, 4, (u, v) => point(u, start + v * (end - start), k, m === white ? 0.011 : 0.0065))
    }
    for (const u of [0.004, 0.996]) {
      stroke(
        g,
        hem,
        Array.from({ length: 17 }, (_, i) => point(u, i / 16, k, 0.011)),
        0.008,
        36,
      )
    }
    stroke(
      g,
      hem,
      Array.from({ length: 62 }, (_, i) => point(i / 61, 1, k, 0)),
      0.012,
      78,
    )
  }
  grid(g, outer, 98, 18, (u, v) => [(u - 0.5) * 1.325, 0.921 + 0.073 * sin(PI * v), -0.073 * cos(PI * v)])
}
export function folded(g, col) {
  const cloth = cotton(col),
    trim = cotton(0xffedcf)
  for (let i = 0; i < 3; i++) {
    const h = (i - 1) * 0.17,
      sg = group(g, 0.014 * sin(i * 5), h, -0.03 * i)
    const m = i === 1 ? material(new T.Color(col).multiplyScalar(0.77), 0.93) : cloth
    cube(sg, m, 0, 0, 0, 1.98, 0.197, 1.28, 0.097)
    for (const x of [0.56, 0.61, 0.684]) cube(sg, trim, x, 0, 0, x === 0.61 ? 0.049 : 0.018, 0.202, 1.291, 0.01)
  }
  for (let i = 0; i < 2; i++)
    cyl(g, cloth, (i - 0.5) * 1.761, (i - 0.5) * 0.168, 0, 0.19, 1.238).rotation.x = PI / 2
}
export function bottle(g, col) {
  const milk = material(frost, 0.33, 0.05),
    m = material(col, 0.33, 0.025)
  cube(g, m, 0, -0.18, 0, 0.806, 1.456, 0.56, 0.172)
  cube(g, milk, 0, -0.158, 0.275, 0.658, 0.625, 0.02, 0.009)
  cube(g, 0x368686, 0, -0.036, 0.294, 0.653, 0.073, 0.016, 0.006)
  cube(g, col, 0, -0.19, 0.295, 0.325, 0.046, 0.014, 0.005)
  cyl(g, milk, 0, 0.564, 0, 0.186, 0.198)
  cyl(g, 0x1a334b, 0, 0.68, 0, 0.202, 0.127)
  cyl(g, 0xeeeee3, 0, 0.814, 0, 0.069, 0.18)
  cube(g, 0x203e58, -0.1, 0.934, 0, 0.55, 0.127, 0.195, 0.049)
}
export function plant(g, col) {
  const pot = material(0xfff1cb, 0.54)
  cyl(g, pot, 0, -0.674, 0, 0.45, 0.613, 0.355)
  cyl(g, pot, 0, -0.414, 0, 0.474, 0.105)
  cyl(g, 0x402728, 0, -0.367, 0, 0.415, 0.06)
  for (let i = 0; i < 12; i++) {
    const leaf = group(g, 0, -0.38, 0),
      a = i * 2.39996
    leaf.rotation.y = a
    const r = 0.48 + 0.29 * cos(i * 4)
    const h = 0.99 + 0.418 * sin(i * 3.49)
    const m = material(new T.Color(col).multiplyScalar(0.74 + i / 21), 0.53, 0.023, { side: T.DoubleSide })
    grid(leaf, m, 9, 20, (u, v) => [
      r * v + 0.083 * abs(u * 2 - 1) * sin(PI * v),
      v * h + 0.218 * sin(PI * v) - 0.022 * v * v,
      (u * 2 - 1) * 0.195 * sin(PI * v) ** 0.7,
    ])
  }
}
export function glass(g, col) {
  const m = material(0xc7f4fa, 0.15, 0.08, {
    transparent: true,
    opacity: 0.34,
    side: T.DoubleSide,
    depthWrite: false,
  })
  mesh(g, new T.CylinderGeometry(0.619, 0.518, 1.96, 60, 1, true), m)
  cyl(g, m, 0, -0.925, 0, 0.536, 0.142)
  mesh(g, new T.TorusGeometry(0.618, 0.024, 12, 58), m, 0, 0.98, 0).rotation.x = PI / 2
  cyl(g, material(col, 0.21, 0.02, { transparent: true, opacity: 0.86 }), 0, -0.237, 0, 0.58, 1.271, 0.51)
}
export function faceClock(g, col) {
  const edge = material(col, 0.3, 0.23)
  const drum = cyl(g, edge, 0, 0, 0, 1, 0.31)
  drum.rotation.x = PI / 2
  cyl(g, frost, 0, 0, 0.164, 0.916, 0.055).rotation.x = PI / 2
  for (let i = 0; i < 60; i++) {
    const a = (i / 30) * PI,
      b = i % 5 === 0
    cube(
      g,
      0x17344a,
      0.8 * sin(a),
      0.8 * cos(a),
      0.197,
      b ? 0.034 : 0.015,
      b ? 0.121 : 0.059,
      0.018,
      0.004,
    ).rotation.z = -a
  }
  function hand(angle, len, width, z, m) {
    const o = group(g, 0, 0, z)
    o.rotation.z = angle
    cube(o, m, 0, len * 0.407, 0, width, len, 0.03, width * 0.18)
    return o
  }
  hand(0.83, 0.51, 0.088, 0.224, 0x253b43)
  hand(-1.07, 0.731, 0.068, 0.26, 0x253b43)
  const seconds = hand(-0.55, 0.846, 0.029, 0.295, 0xf74c27)
  oval(g, 0xec472d, 0, 0, 0.323, 0.063)
  return (t) => {
    seconds.rotation.z = -0.55 - (Math.floor(t * 8) * PI) / 30
  }
}
export function phone(g, col) {
  cube(g, 0x171a2d, 0, 0, 0, 1.06, 2, 0.153, 0.075)
  cube(g, col, 0, 0, 0.068, 0.985, 1.904, 0.03, 0.014)
  cube(g, 0x10172b, 0, 0.884, 0.09, 0.378, 0.077, 0.018, 0.009)
  cube(g, 0xffffff, 0, -0.86, 0.092, 0.327, 0.021, 0.015, 0.007)
  for (let i = 0; i < 3; i++) {
    const k = i % 2
    cube(g, k ? 0xffcb55 : 0xf5f0df, k ? 0.117 : -0.117, 0.442 - i * 0.299, 0.092, 0.602, 0.214, 0.025, 0.012)
    for (let j = 0; j < 3; j++)
      oval(g, 0x36597b, (k ? 0.117 : -0.117) + (j - 1) * 0.108, 0.442 - i * 0.299, 0.109, 0.027)
  }
}
