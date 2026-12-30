const cache = {}
export const load = src => cache[src] ||= new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src })

export async function render(doc, canvas, scale = 1) {
  await Promise.all(doc.els.filter(e => e.type === 'text').map(e => document.fonts.load(`${e.bold ? 700 : 400} 40px "${e.font}"`).catch(() => {})))
  const imgs = await Promise.all(doc.els.map(e => e.src ? load(e.src) : null))
  canvas.width = Math.round(doc.W * scale); canvas.height = Math.round(doc.H * scale)
  const x = canvas.getContext('2d'); x.scale(scale, scale)
  if (doc.bg2) { const g = x.createLinearGradient(0, 0, doc.W, doc.H); g.addColorStop(0, doc.bg); g.addColorStop(1, doc.bg2); x.fillStyle = g } else x.fillStyle = doc.bg
  x.fillRect(0, 0, doc.W, doc.H)
  doc.els.forEach((e, i) => {
    x.save(); x.globalAlpha = e.opacity; x.fillStyle = e.fill; x.beginPath()
    if (e.type === 'ellipse') { x.ellipse(e.x + e.w / 2, e.y + e.h / 2, e.w / 2, e.h / 2, 0, 0, 7); x.fill() }
    else if (e.type !== 'text') {
      x.roundRect(e.x, e.y, e.w, e.h, Math.min(e.radius || 0, e.w / 2, e.h / 2))
      const img = imgs[i]
      if (img) { x.clip(); const s = Math.max(e.w / img.width, e.h / img.height) * e.zoom, w = img.width * s, h = img.height * s; x.drawImage(img, e.x + (e.w - w) / 2, e.y + (e.h - h) / 2, w, h) }
      else x.fill()
    } else {
      x.font = `${e.italic ? 'italic ' : ''}${e.bold ? 700 : 400} ${e.size}px "${e.font}", sans-serif`
      x.textAlign = e.align; x.textBaseline = 'top'
      const at = e.align === 'left' ? e.x : e.align === 'right' ? e.x + e.w : e.x + e.w / 2
      const lines = e.text.split('\n').flatMap(p => p.split(' ').reduce((out, word) => { const last = out[out.length - 1], next = last ? `${last} ${word}` : word; if (last && x.measureText(next).width > e.w) out.push(word); else out[out.length - 1] = next; return out }, ['']))
      lines.forEach((l, n) => x.fillText(l, at, e.y + n * e.size * e.line))
    }
    x.restore()
  })
}
