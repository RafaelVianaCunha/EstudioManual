// Vocabulário procedural do Estúdio. Só aceita dados validados pelo host.
import * as T from 'three'
import { towel, folded, faceClock, bottle, phone, plant, glass } from './objetos.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const { sin, cos, PI, max, min } = Math,
  rad = PI / 180,
  X = (...a) => new T.Vector3(...a)
const { w, h } = window.config
const R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
R.setSize(w, h)
R.outputColorSpace = T.SRGBColorSpace
const c = new T.PerspectiveCamera(38, w / h, 0.045, 98)
const view = document.createElement('canvas')
view.width = w
view.height = h
const ctx = view.getContext('2d')
let key = '',
  s,
  actions = [],
  rand
function group(base, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  base.add(g)
  g.position.set(x, y, z)
  return g
}
function mesh(base, geo, col, x = 0, y = 0, z = 0, rough = 0.38) {
  const mat = col.isMaterial
    ? col
    : new T.MeshStandardMaterial({ color: col, roughness: rough, metalness: 0.028, side: T.DoubleSide })
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  base.add(m)
  return m
}
function ball(g, col, x, y, z, a, b = a, d = a) {
  const bdy = mesh(g, new T.SphereGeometry(1, 32, 22), col, x, y, z)
  bdy.scale.set(a, b, d)
  return bdy
}
function line(g, col, pts, r = 0.1, segments = 32) {
  const spline = new T.CatmullRomCurve3(
    pts.map((p) => X(...p)),
    false,
    'catmullrom',
    0.45,
  )
  return mesh(g, new T.TubeGeometry(spline, segments, r, 13, false), col)
}
function film(col, opacity = 0.35) {
  return new T.MeshPhysicalMaterial({
    color: col,
    transparent: true,
    opacity,
    roughness: 0.24,
    metalness: 0,
    clearcoat: 0.32,
    depthWrite: false,
    side: T.DoubleSide,
  })
}
function hemacia(g, col) {
  const points = []
  for (let i = 0; i <= 46; i++) {
    const a = (i * PI) / 46,
      r = sin(a)
    points.push(new T.Vector2(r, cos(a) * (0.125 + 0.608 * r * r)))
  }
  mesh(g, new T.LatheGeometry(points, 52), col)
}
function cell(g, col) {
  const shell = ball(g, film(col, 0.43), 0, 0, 0, 1)
  shell.renderOrder = 2
  ball(g, new T.Color(col).multiplyScalar(0.57), -0.08, 0, 0.05, 0.44, 0.42, 0.41)
  ball(g, '#bbf2e3', -0.2, 0.02, 0.34, 0.09)
  for (let j = 0; j < 21; j++) {
    const q = X(rand() - 0.5, rand() - 0.5, rand() - 0.5)
      .normalize()
      .multiplyScalar(0.53 + rand() * 0.3)
    const a = 0.026 + rand() * 0.061
    ball(g, j % 3 === 0 ? '#ffc261' : '#91e0da', q.x, q.y, q.z, a, a * 1.55, a).rotation.z = rand() * 6
  }
}
function antibody(g, col) {
  const pts = [
    [0, -0.89, 0],
    [0, 0.05, 0],
    [0.5, 0.67, 0],
  ]
  for (let k of [-1, 1]) {
    const p = pts.map((v) => [k * (v[0] + 0.084), v[1], 0])
    line(g, col, p, 0.109)
    line(
      g,
      '#f7e4b4',
      [
        [k * 0.34, 0.12, 0],
        [k * 0.73, 0.567, 0],
      ],
      0.073,
    )
    ball(g, col, k * 0.58, 0.67, 0, 0.11)
  }
}
function neurono(g, col) {
  ball(g, col, 0, 0, 0, 0.37, 0.32, 0.36)
  ball(g, '#d07959', 0, 0, 0.264, 0.14)
  for (let i = 0; i < 7; i++) {
    const f = group(g)
    f.rotation.z = (PI * 2 * i) / 7
    f.rotation.y = rand() * 0.7
    line(
      f,
      col,
      [
        [0, 0, 0],
        [0.08, 0.42, 0.052],
        [-0.07, 0.69, 0],
        [0.11, 0.95, 0.11],
      ],
      0.05,
    )
    for (let k of [-1, 1])
      line(
        f,
        col,
        [
          [-0.07, 0.69, 0],
          [k * 0.18, 0.795, -0.06],
          [k * 0.2, 0.94, 0.02],
        ],
        0.025,
      )
  }
}
function tooth(g, col) {
  for (let i of [-1, 1]) {
    const m = mesh(g, new T.ConeGeometry(0.28, 1.21, 28), col, 0.277 * i, -0.38, 0)
    m.rotation.z = PI + i * 0.16
    for (let k of [-1, 1]) ball(g, '#fff9e4', i * 0.285, 0.52, k * 0.22, 0.373, 0.425, 0.392)
  }
  mesh(g, new RoundedBoxGeometry(1.27, 0.898, 1.16, 7, 0.37), col, 0, 0.337, 0)
}
function form(g, n) {
  const col = n.color
  switch (n.shape) {
    case 'grupo':
      break
    case 'toalha':
      towel(g, col, true)
      break
    case 'toalhaDobrada':
      folded(g, col)
      break
    case 'relogio':
      actions.push(faceClock(g, col))
      break
    case 'frasco':
      bottle(g, col)
      break
    case 'celular':
      phone(g, col)
      break
    case 'planta':
      plant(g, col)
      break
    case 'copo':
      glass(g, col)
      break
    case 'esfera':
      ball(g, col, 0, 0, 0, 1)
      break
    case 'capsula':
      mesh(g, new T.CapsuleGeometry(0.48, 1, 12, 30), col)
      break
    case 'caixa':
      mesh(g, new RoundedBoxGeometry(2, 2, 2, 6, 0.26), col)
      break
    case 'lamina':
      mesh(g, new RoundedBoxGeometry(2, 0.085, 2, 3, 0.03), col)
      break
    case 'cone':
      mesh(g, new T.ConeGeometry(1, 2, 36), col)
      break
    case 'arco':
    case 'anel':
      mesh(g, new T.TorusGeometry(0.84, 0.157, 24, 72, n.shape === 'arco' ? PI : 2 * PI), col)
      break
    case 'tubo':
    case 'fibra':
    case 'canal':
    case 'filamento':
      line(
        g,
        col,
        n.points.length > 1
          ? n.points
          : [
              [-1, 0, 0],
              [-0.46, 0.11, 0],
              [0.52, -0.1, 0.125],
              [1, 0, 0],
            ],
        { tubo: 0.38, fibra: 0.115, canal: 0.7, filamento: 0.039 }[n.shape],
        64,
      )
      break
    case 'hemacia':
      hemacia(g, col)
      break
    case 'celula':
      cell(g, col)
      break
    case 'neurono':
      neurono(g, col)
      break
    case 'anticorpo':
      antibody(g, col)
      break
    case 'dente':
      tooth(g, col)
      break
    case 'olho':
      ball(g, '#fff9ea', 0, 0, 0, 1, 0.96, 1)
      ball(g, col, 0, 0, 0.87, 0.51, 0.51, 0.17)
      ball(g, '#132638', 0, 0, 0.96, 0.29, 0.29, 0.108)
      ball(g, '#fff', 0.12, 0.18, 1.05, 0.064)
      ball(g, film('#c7f5ff', 0.13), 0, 0, 0.85, 0.55, 0.55, 0.26)
      break
    case 'molecula':
      ball(g, col, 0, 0, 0, 0.49)
      for (let k of [-1, 1]) {
        line(
          g,
          '#dfdbd2',
          [
            [0, 0, 0],
            [k * 0.72, 0.4, 0.09],
          ],
          0.115,
          8,
        )
        ball(g, '#fff3dd', k * 0.71, 0.4, 0.09, 0.313)
      }
      break
    case 'espinho':
    case 'gota': {
      const a = []
      for (let i = 0; i <= 42; i++) {
        let q = i / 42
        a.push(
          new T.Vector2(
            n.shape === 'gota' ? 0.76 * (1 - q) ** 1.18 * Math.sqrt(q) * 2.18 : 0.25 * (1 - q),
            q * 2 - 1,
          ),
        )
      }
      mesh(g, new T.LatheGeometry(a, 34), col)
      break
    }
    case 'pilula':
      for (let k of [-1, 1]) {
        const cap = mesh(
          g,
          new T.CylinderGeometry(0.455, 0.455, 0.54, 30),
          k === 1 ? col : '#fffbeb',
          0,
          k * 0.27,
          0,
        )
        ball(g, cap.material, 0, k * 0.54, 0, 0.455)
      }
      break
    case 'microbio':
      ball(g, col, 0, 0, 0, 0.75)
      for (let i = 0; i < 31; i++) {
        const a = i * 2.39996,
          z = 1 - (2 * i) / 31,
          r = Math.sqrt(1 - z * z),
          v = X(cos(a) * r, sin(a) * r, z)
        line(
          g,
          '#ee7158',
          [v.clone().multiplyScalar(0.68).toArray(), v.clone().multiplyScalar(0.96).toArray()],
          0.034,
          6,
        )
        ball(g, '#ffc16d', v.x, v.y, v.z, 0.084)
      }
      break
    case 'lipidio':
      ball(g, col, 0, 0, 0, 0.93)
      ball(g, film('#fff4a6', 0.18), 0, 0, 0, 1)
      ball(g, '#b24f4e', -0.47, 0.52, 0.66, 0.21, 0.17, 0.12)
      break
    case 'osso':
      mesh(g, new T.CapsuleGeometry(0.25, 1.32, 10, 24), col)
      for (const k of [-1, 1]) for (const j of [-1, 1]) ball(g, col, j * 0.21, k * 0.8, 0, 0.312, 0.264, 0.36)
      break
    case 'tecido':
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 4; j++) {
          const piece = mesh(
            g,
            new RoundedBoxGeometry(0.412, 0.505, 0.57, 3, 0.129),
            new T.Color(col).multiplyScalar(0.78 + 0.32 * rand()),
            (i - 2) * 0.412 + (j % 2) * 0.034,
            (j - 1.5) * 0.51,
            0.034 * rand(),
          )
          ball(
            g,
            new T.Color(col).multiplyScalar(0.45),
            piece.position.x,
            piece.position.y,
            0.253,
            0.108,
            0.142,
            0.083,
          )
        }
      break
    case 'foliculo':
      line(
        g,
        '#f59b83',
        [
          [0, -0.91, 0],
          [-0.16, -0.36, 0.08],
          [0.12, 0.28, 0.02],
        ],
        0.23,
      )
      ball(g, col, 0, -0.86, 0, 0.163, 0.217, 0.163)
      line(
        g,
        '#46201f',
        [
          [0, -0.86, 0],
          [-0.16, -0.36, 0.08],
          [0.1, 0.3, 0.02],
          [0.08, 0.97, 0],
        ],
        0.094,
      )
      break
    case 'glandula':
      for (let j = 0; j < 22; j++) {
        let a = j * 2.4,
          r = 0.31 + 0.27 * rand()
        ball(g, col, r * cos(a), r * sin(a) - 0.175, 0.24 * (rand() - 0.5), 0.267, 0.201, 0.263)
      }
      line(
        g,
        col,
        [
          [0, 0, 0],
          [-0.11, 0.61, 0.12],
          [0.16, 1.01, 0.095],
        ],
        0.129,
      )
      break
    case 'lente':
      ball(g, film(col, 0.58), 0, 0, 0, 0.21, 1, 1)
      break
  }
  if (n.alpha < 0.999)
    g.traverse((o) => {
      if (o.material) {
        o.material.transparent = true
        o.material.opacity = n.alpha
        o.material.depthWrite = false
      }
    })
}
function build(d) {
  if (s)
    s.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
  actions = []
  let seed = 314159
  rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  s = new T.Scene()
  const bg = document.createElement('canvas')
  bg.width = 640
  bg.height = 640
  const g = bg.getContext('2d'),
    gr = g.createRadialGradient(300, 235, 25, 295, 240, 528)
  const base = new T.Color(d.bg)
  gr.addColorStop(0, '#' + base.clone().multiplyScalar(2.35).getHexString())
  gr.addColorStop(0.55, d.bg)
  gr.addColorStop(1, '#' + base.clone().multiplyScalar(0.195).getHexString())
  g.fillStyle = gr
  g.fillRect(0, 0, 640, 640)
  for (let i = 0; i < 153; i++) {
    const x = rand() * 640,
      y = rand() * 640,
      z = rand() * 4 + 0.8
    g.fillStyle = 'rgba(202,242,239,' + rand() * 0.128 + ')'
    g.beginPath()
    g.arc(x, y, z, 0, 2 * PI)
    g.fill()
  }
  s.background?.dispose()
  s.background = new T.CanvasTexture(bg)
  s.background.colorSpace = T.SRGBColorSpace
  s.add(new T.HemisphereLight(0xfffbf8, 0xffc4bc, 1.33))
  for (let [co, int, x, y, z] of [
    [0xffe5cb, 2.19, -4, 5, 5],
    [0x8deafc, 1.2, 4, 1, 4],
    [0xffb96a, 3.11, 3, 4, -4],
    [0x48c7fe, 2.93, -4, 4, -3],
  ]) {
    const l = new T.DirectionalLight(co, int)
    l.position.set(x, y, z)
    s.add(l)
  }
  const groups = []
  for (let n of d.nodes) {
    let host = n.parent < 0 ? s : groups[n.parent]
    const parent = group(host)
    groups.push(parent)
    for (let i = 0; i < n.count; i++) {
      let o = group(parent)
      form(o, n)
      actions.push((t) => {
        let q = min(1, max(0, (t - n.from) / (n.to - n.from))),
          u = q * q * (3 - 2 * q)
        const cycle = q * PI * 2 + i * 0.32
        const pos = n.pos.map((v, l) => v + n.step[l] * i + n.move[l] * u)
        const rot = n.rot.map((v, l) => (v + n.turn[l] * u) * rad)
        let k = 1
        switch (n.motion) {
          case 'crescer':
            k = 0.014 + 0.986 * u
            break
          case 'contrair':
            k = 1 - 0.83 * u
            break
          case 'pulso':
            k = 1 + 0.063 * sin(2 * cycle)
            break
          case 'girar':
            rot[1] += cycle * 0.75
            break
          case 'orbitar':
            pos[0] += cos(cycle) * 0.72
            pos[2] += sin(cycle) * 0.72
            break
          case 'flutuar':
            pos[1] += 0.119 * sin(cycle)
            rot[0] += cos(cycle) * 0.09
            break
          case 'vibrar':
            pos[0] += 0.048 * sin(6 * cycle)
            break
          case 'ondular':
            pos[1] += 0.18 * sin(2 * cycle)
            rot[2] += 0.16 * cos(2 * cycle)
            break
          case 'bater':
            k = 1 + 0.141 * max(0, sin(3 * cycle)) ** 5 + 0.04 * max(0, sin(3 * cycle - 1.8)) ** 4
            break
        }
        o.position.set(...pos)
        o.rotation.set(...rot)
        o.scale.set(...n.size.map((v) => v * k))
      })
    }
    if (n.shape === 'grupo') {
      actions.push((t) => {
        let x = min(1, max(0, (t - n.from) / (n.to - n.from))),
          u = x * x * (3 - 2 * x)
        parent.position.set(...n.pos.map((v, i) => v + n.move[i] * u))
        parent.rotation.set(...n.rot.map((v, i) => (v + n.turn[i] * u) * rad))
        parent.scale.set(...n.size)
      })
    }
  }
}
window.draw = (u, d) => {
  const j = JSON.stringify(d)
  if (j !== key) {
    build(d)
    key = j
  }
  const p = min(1, max(0, u))
  for (const run of actions) run(p)
  c.position.set(...d.camera.map((v, i) => v + (d.end[i] - v) * p))
  c.lookAt(...d.aim)
  c.updateProjectionMatrix()
  c.updateMatrixWorld()
  R.render(s, c)
  ctx.drawImage(R.domElement, 0, 0)
  return view
}
