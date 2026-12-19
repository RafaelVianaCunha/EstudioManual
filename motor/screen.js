// Composição determinista. A animação 3D é renderizada novamente a cada quadro.
const canvas = document.createElement('canvas')
document.body.append(canvas)
const ctx = canvas.getContext('2d', { alpha: false })
const w = window.config.w,
  h = window.config.h,
  wide = w > h
const W = wide ? 1920 : 1080,
  H = wide ? 1080 : 1920
canvas.width = w
canvas.height = h
const pack = window.config.pack
window.frameWidth = pack === 'wide' ? Math.max(w, 640) : wide ? Math.round((h * 0.5625) / 9) * 9 : w
await document.fonts.load('800 48px Bric')
const imported = pack.startsWith('clipe-')
if (imported) window.draw = () => window.decoded
else if (pack === 'novo') await import('/original.js')
else
  await import('/acervo/' + pack + '/film.js').catch((e) => {
    console.error(String(e))
    document.documentElement.dataset.ready = 'error'
    throw e
  })
const draw = window.draw
const cream = '#fff9e9',
  ink = '#171527',
  yellow = '#ffc315'
function title(txt, x, y, sz, stroke, color, limit, pop = 1) {
  if (!txt) return
  ctx.save()
  ctx.translate(x, y)
  ctx.font = '900 ' + sz + 'px "Avenir Next","Arial Black",Bric,sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  const k = Math.min(1, limit / (ctx.measureText(txt).width || 1)) * pop
  ctx.scale(k, k)
  ctx.lineWidth = stroke
  ctx.strokeStyle = ink
  ctx.fillStyle = color
  ctx.shadowColor = '#14091b86'
  ctx.shadowBlur = 5
  ctx.shadowOffsetY = 5
  ctx.strokeText(txt, 0, 0)
  ctx.shadowColor = 'transparent'
  ctx.fillText(txt, 0, 0)
  ctx.restore()
}
function wrap(text, len, max = 2) {
  const words = text.trim().split(/\s+/),
    r = ['']
  for (const word of words) {
    if (r.at(-1).length + word.length >= len && r.at(-1) && r.length < max) r.push(word)
    else r[r.length - 1] = (r.at(-1) + ' ' + word).trim()
  }
  if (r.length === 1 && words.length >= 4 && max > 1 && text.length > 16) {
    const a = Math.round(words.length / 2)
    return [words.slice(0, a).join(' '), words.slice(a).join(' ')]
  }
  return r
}
function brand(handle) {
  if (!handle) return
  ctx.save()
  ctx.globalAlpha = 0.296
  ctx.font = '800 ' + (wide ? 25 : 31) + 'px "Avenir Next",Bric,sans-serif'
  ctx.strokeStyle = '#171426'
  ctx.lineWidth = 4
  ctx.fillStyle = '#fff9ee'
  const x = wide ? 85 : 72,
    y = wide ? 80 : 225
  ctx.strokeText(handle, x, y)
  ctx.fillText(handle, x, y)
  ctx.restore()
}
function compose(frame) {
  const { time, t, tag, caption, accent, age, cover, handle, clean, focus, info, design } = frame
  const raw = draw(time, pack === 'novo' ? design : undefined)
  if (!raw || !raw.width) throw new Error('Cena sem imagem')
  ctx.setTransform(w / W, 0, 0, h / H, 0, 0)
  ctx.fillStyle = '#153447'
  ctx.fillRect(0, 0, W, H)
  const tallInWide = wide && raw.width < raw.height
  const wideInTall = !wide && raw.width > raw.height
  if (tallInWide) {
    // Quadro didático. Nunca esticar uma câmera vertical para preencher o 16:9.
    const grad = ctx.createRadialGradient(633, 414, 45, 705, 423, 1226)
    grad.addColorStop(0, '#236475')
    grad.addColorStop(1, '#09182a')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)
    ctx.save()
    ctx.globalAlpha = 0.135
    ctx.lineWidth = 1.5
    ctx.strokeStyle = '#80ccd2'
    for (let i = 1; i < 9; i++) {
      ctx.beginPath()
      ctx.arc(447, 536, 156 + i * 74 + 8 * Math.sin(t * 1.4), 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()
    const size = 825,
      left = 136
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(left, 48, size, 984, 48)
    ctx.clip()
    const fit = Math.max(size / raw.width, 984 / raw.height)
    const dh = fit * raw.height,
      dw = fit * raw.width
    ctx.drawImage(raw, left + (size - dw) * 0.5, 540 - dh * (imported ? 0.5 : 0.47), dw, dh)
    ctx.restore()
    const lines = wrap(tag || info || '', 17, 4),
      font = 94
    lines.forEach((txt, i) =>
      title(
        txt,
        1390,
        515 + (i - (lines.length - 1) / 2) * font,
        font,
        10,
        i === lines.length - 1 ? yellow : cream,
        716,
      ),
    )
  } else if (wideInTall) {
    const cw = (raw.height * 9) / 16,
      x = Math.min(raw.width - cw, Math.max(0, (focus ?? 0.5) * raw.width - cw / 2))
    ctx.drawImage(raw, x, 0, cw, raw.height, 0, 0, W, H)
  } else if (imported) {
    const fit = Math.max(W / raw.width, H / raw.height)
    const dw = raw.width * fit,
      dh = raw.height * fit
    ctx.drawImage(raw, (W - dw) * (focus ?? 0.5), (H - dh) * 0.5, dw, dh)
  } else ctx.drawImage(raw, 0, 0, W, H)
  if (clean) return canvas.toDataURL('image/jpeg', 0.965).split(',')[1]
  const vignette = ctx.createRadialGradient(W * 0.5, H * 0.45, 338, W * 0.5, H * 0.48, 1220)
  vignette.addColorStop(0, '#06112800')
  vignette.addColorStop(0.6, '#0611280d')
  vignette.addColorStop(1, '#040d2151')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, W, H)
  brand(handle)
  if (cover) {
    const lines = wrap(cover.toUpperCase(), wide ? 22 : 15, 3)
    const x = tallInWide ? 1390 : W / 2
    const y = tallInWide ? 536 : wide ? 815 : 407
    lines.forEach((line, i) =>
      title(
        line,
        x,
        y + (i - (lines.length - 1) * 0.5) * (wide ? 117 : 107),
        i === lines.length - 1 ? 124 : 105,
        17,
        i === lines.length - 1 ? yellow : cream,
        tallInWide ? 755 : wide ? 1520 : 935,
      ),
    )
  } else {
    if (tag && !tallInWide) {
      const lines = wrap(tag, wide ? 34 : 20, 2)
      lines.forEach((line, i) =>
        title(
          line,
          W * 0.49,
          (wide ? 157 : 373) + (i - (lines.length - 1) / 2) * 90,
          wide ? 73 : 88,
          12,
          i === lines.length - 1 ? yellow : cream,
          wide ? 1480 : 866,
        ),
      )
    }
    if (!wide && caption) {
      const scale = 0.99 + 0.047 * Math.sin(Math.PI * Math.min(1, Math.max(0, age / 0.18)))
      title(caption, 516, 1400, 104, 16, accent ? yellow : cream, 850, scale)
    }
  }
  return canvas.toDataURL('image/jpeg', 0.964).split(',')[1]
}
window.compose = compose
window.importFrame = async (frame) => {
  const img = new Image()
  img.src = 'data:image/jpeg;base64,' + frame.image
  await img.decode()
  window.decoded = img
  try {
    return compose(frame)
  } finally {
    window.decoded = null
  }
}
window.renderReady = true

document.documentElement.dataset.ready = '1'
