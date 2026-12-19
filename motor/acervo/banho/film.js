// Uma cena de banheiro em quatro enquadramentos. O corte macro mostra a trama, sem simular quais objetos têm vírus.
import * as T from 'three'
import {
  vec,
  material,
  mesh,
  group,
  cube,
  oval,
  cyl,
  towel,
  rail,
  folded,
  plant,
  bottle,
  cotton,
} from '../../objetos.js'
const { PI, sin, cos, exp } = Math
const { w, h } = window.config
const R = new T.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
})
R.setSize(w, h)
R.shadowMap.enabled = true
R.shadowMap.type = T.PCFSoftShadowMap
R.outputColorSpace = T.SRGBColorSpace
const c = new T.PerspectiveCamera(34, w / h, 0.018, 55)
const amber = 0xff9513,
  petrol = 0x0093bd
function scene(macro = false) {
  const s = new T.Scene()
  s.background = new T.Color(macro ? 0x863120 : 0x6aacb0)
  s.add(new T.HemisphereLight(0xfff8de, 0xc6cded, 1.16))
  for (const [x, y, z, clr, strength] of [
    [-3.7, 5.4, 4.6, 0xffeddb, 2.42],
    [4, 1, 5, 0xb5eaff, 1.38],
    [2, 3, -3, 0xffc765, 2.4],
  ]) {
    const sun = new T.DirectionalLight(clr, strength)
    sun.position.set(x, y, z)
    s.add(sun)
    if (x < 0) {
      sun.castShadow = true
      const b = macro ? 2.2 : 4
      Object.assign(sun.shadow.camera, { left: -b, right: b, bottom: -b, top: b, near: 0.1, far: 22 })
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.mapSize.set(w >= 960 ? 2048 : 1024, w >= 960 ? 2048 : 1024)
      sun.shadow.normalBias = 0.002
      sun.shadow.bias = -0.00044
    }
  }
  return s
}
function bathroom() {
  const s = scene()
  cube(s, 0xa8c2c7, 0, -2, -0.72, 17, 25, 0.22)
  const tile = Array.from({ length: 4 }, (_, i) =>
    material([0x4d9f9f, 0x53a5a5, 0x57a7a3, 0x54a39f][i], 0.28, 0.05),
  )
  for (let j = -19; j <= 11; j++)
    for (let i = -6; i <= 6; i++)
      cube(
        s,
        tile[Math.abs(i * 13 + j * 5) % 4],
        i * 0.878 - 0.12,
        j * 0.674 + 0.095,
        -0.508,
        0.869,
        0.666,
        0.09,
        0.022,
      )
  const steel = material(0xb2c3c4, 0.27, 0.42)
  const wood = material(0xc36a38, 0.51)
  const tray = group(s, 0, -1.636, 0.035)
  cube(tray, wood, 0, -0.098, 0, 9, 0.201, 1.496, 0.068)
  cube(tray, 0xffc574, 0, -0.06, 0.742, 8.91, 0.026, 0.021, 0.008)
  const pots = []
  for (let k of [-1, 1]) {
    const a = group(tray, k * 2.19, 0.473, 0)
    a.scale.setScalar(0.48)
    a.rotation.y = k * -0.43
    if (k < 0) plant(a, 0x258752)
    else bottle(a, 0xe17a54)
    pots.push(a)
    const border = group(s, 2.84 * k, 0.75, -0.406)
    cyl(border, 0xffdda1, 0, 0, 0, 1.04, 0.091).rotation.x = PI / 2
    cyl(border, 0xe6f7fa, 0, 0, 0.036, 0.972, 0.068).rotation.x = PI / 2
  }
  const racks = [],
    cloths = []
  for (let k of [-1, 1]) {
    const rack = group(s, k * 0.912, 1.135, -0.157)
    rail(rack, steel, 1.675)
    const pivot = group(rack, 0, 0, 0)
    const cloth = group(pivot, 0, -0.923, 0)
    towel(cloth, k < 0 ? amber : petrol)
    racks.push(rack)
    cloths.push(pivot)
  }
  const stacks = []
  for (const k of [-1, 1]) {
    const f = group(tray, k * 0.874, 0.234, -0.018)
    f.scale.setScalar(0.795)
    f.rotation.y = -k * 0.083
    folded(f, k < 0 ? amber : petrol)
    stacks.push(f)
  }
  return {
    s,
    draw(t, shot, u) {
      const shelved = shot === 2
      for (let i = 0; i < 2; i++) {
        const k = i ? 1 : -1
        racks[i].position.x = k * (shelved ? 1.105 : 0.89)
        cloths[i].visible = !shelved
        stacks[i].visible = shelved
        cloths[i].rotation.x =
          -0.041 - 0.128 * Math.exp(-u * 5) * Math.cos(u * 13 + i * 0.86) - 0.015 * sin(6 * t + 1.5 * i)
        cloths[i].rotation.z = 0.0045 * sin(7 * t + i)
      }
      const ease = u * u * (3 - 2 * u)
      const wide = w > h
      if (shot === 0) {
        const x = -0.054 - 0.89 * ease
        const distance = (wide ? 4.95 : 12.04) - (wide ? 2.91 : 7.09) * ease
        c.position.set(x + (0.76 - 1.33 * u), 0.82 - 0.54 * u, distance)
        c.lookAt(x, 0.19 - 0.204 * u, 0)
        c.rotateZ(-0.056 + 0.064 * u)
      } else if (shelved) {
        const d = (wide ? 3.05 : 8.15) + 2.36 * ease
        c.position.set(-1.16 + u * 1.98, -1.4 + d * 0.72, d * 0.77)
        c.lookAt(-0.34 + 0.37 * ease, -1.425, 0.12)
        c.rotateZ(0.064 - 0.077 * u)
      } else {
        const d = (wide ? 3.23 : 6.29) + (wide ? 1.8 : 4.73) * ease
        c.position.set(-1.01 + u * 1.84, 0.096 + 0.29 * u, d)
        c.lookAt(-0.892 + 0.892 * ease, 0.17 - 0.25 * ease, -0.075)
        c.rotateZ(0.013 * cos(PI * u))
      }
    },
  }
}
function fiberWorld() {
  const s = scene(true)
  cube(s, cotton(0xbc5718), 0, 0, -0.35, 9, 9, 0.3)
  let seed = 172
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const curve = new T.CatmullRomCurve3(
    [
      [-0.075, -0.082, -0.31],
      [-0.091, -0.075, 0.091],
      [-0.03, -0.03, 0.227],
      [0.077, 0.04, 0.197],
      [0.083, 0.08, -0.28],
    ].map((a) => vec(...a)),
  )
  const base = new T.TubeGeometry(curve, 28, 0.038, 10, false)
  const weave = cotton(0xffffff)
  weave.bumpScale = 0.055
  weave.map = weave.map.clone()
  weave.map.repeat.set(1, 1)
  weave.bumpMap = weave.map
  const thread = new T.InstancedMesh(base, weave, 27 * 27)
  const obj = new T.Object3D()
  let i = 0
  for (let y = -13; y <= 13; y++)
    for (let x = -13; x <= 13; x++) {
      obj.position.set(
        x * 0.188 + random() * 0.051,
        y * 0.162 + random() * 0.033,
        0.028 * sin(x * 0.84 + y * 0.41),
      )
      obj.rotation.set(random() * 0.3 - 0.15, random() * 0.24 - 0.12, (y % 2 ? -0.39 : 0.365) + random() * 0.49)
      obj.scale.set(1.12, 0.935, 0.92 + random() * 0.31)
      obj.updateMatrix()
      thread.setMatrixAt(i, obj.matrix)
      const clr = y === 3 || y === 4 ? 0xffefc2 : 0xf89927
      thread.setColorAt(i++, new T.Color(clr).multiplyScalar(0.75 + random() * 0.33))
    }
  thread.castShadow = thread.receiveShadow = true
  s.add(thread)
  return {
    s,
    draw(t, shot, u) {
      const k = w > h ? 0.76 : 1
      c.position.set(0.34 - 0.41 * u, -0.764 - 0.11 * u, (2.71 - 1.226 * u) * k)
      c.lookAt(-0.12 + u * 0.26, 0.26 - u * 0.21, 0.113)
      c.rotateZ(0.41 - 0.27 * u)
    },
  }
}
let home, micro
window.draw = (t) => {
  const i = Math.max(0, Math.min(3, Math.floor(t / 4))),
    u = Math.min(1, (t - i * 4) / 4)
  const obj = i === 1 ? (micro ??= fiberWorld()) : (home ??= bathroom())
  obj.draw(t, i, u)
  c.updateProjectionMatrix()
  c.updateMatrixWorld()
  R.render(obj.s, c)
  return R.domElement
}
