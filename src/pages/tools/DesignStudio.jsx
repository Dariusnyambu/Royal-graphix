import { useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'
import { POSTERS, LETTERHEADS, T, IMG, uid } from '@/design/templates'
import { render } from '@/design/render'

const FONTS = ['Inter', 'Poppins', 'Montserrat', 'Oswald', 'Bebas Neue', 'Playfair Display']
const FONT_URL = `https://fonts.googleapis.com/css2?family=Inter:wght@400;700&family=Poppins:wght@400;700&family=Montserrat:wght@400;700&family=Oswald:wght@400;700&family=Bebas+Neue&family=Playfair+Display:wght@400;700&display=swap`
const FORMATS = { 'Square 1080×1080': [1080, 1080], 'Portrait 1080×1350': [1080, 1350], 'Story 1080×1920': [1080, 1920], 'A4 portrait': [2480, 3508], 'A4 landscape': [3508, 2480] }

function Thumb({ t }) {
  const [src, setSrc] = useState('')
  useEffect(() => { const d = t.make(), c = document.createElement('canvas'); render(d, c, 240 / d.W).then(() => setSrc(c.toDataURL('image/jpeg', 0.8))) }, [t])
  return src ? <img src={src} alt={t.name} style={{ width: '100%', display: 'block' }} /> : <div style={{ aspectRatio: '4/5' }} />
}

function Editor({ start, poster, storeKey, back }) {
  const [hist, setHist] = useState({ past: [], doc: start, next: [] })
  const [sel, setSel] = useState(null)
  const [zoom, setZoom] = useState(100)
  const canvas = useRef(null), drag = useRef(null)
  const doc = hist.doc, el = doc.els.find(e => e.id === sel)
  useEffect(() => { const c = document.createElement('canvas'); let live = true; render(doc, c).then(() => { const v = canvas.current; if (!live || !v) return; v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0) }); return () => { live = false } }, [doc])

  const commit = d => setHist(h => ({ past: [...h.past.slice(-50), h.doc], doc: d, next: [] }))
  const patch = p => commit({ ...doc, els: doc.els.map(e => e.id === sel ? { ...e, ...p } : e) })
  const add = e => { commit({ ...doc, els: [...doc.els, e] }); setSel(e.id) }
  const undo = () => setHist(h => h.past.length ? { past: h.past.slice(0, -1), doc: h.past.at(-1), next: [h.doc, ...h.next] } : h)
  const redo = () => setHist(h => h.next.length ? { past: [...h.past, h.doc], doc: h.next[0], next: h.next.slice(1) } : h)
  const layer = dir => { const a = [...doc.els], i = a.findIndex(e => e.id === sel), j = Math.min(a.length - 1, Math.max(0, i + dir));[a[i], a[j]] = [a[j], a[i]]; commit({ ...doc, els: a }) }
  const resizeDoc = (W, H) => { const sx = W / doc.W, sy = H / doc.H, s = Math.min(sx, sy); commit({ ...doc, W, H, els: doc.els.map(e => ({ ...e, x: e.x * sx, y: e.y * sy, w: e.w * sx, h: e.h * sy, size: e.size && e.size * s, radius: e.radius && e.radius * s })) }) }

  const point = ev => { const r = canvas.current.getBoundingClientRect(), k = doc.W / r.width; return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k, k } }
  const down = ev => {
    const p = point(ev)
    const corner = el && Math.hypot(p.x - el.x - el.w, p.y - el.y - el.h) < 24 * p.k
    const hit = corner ? el : [...doc.els].reverse().find(e => p.x >= e.x && p.x <= e.x + e.w && p.y >= e.y && p.y <= e.y + e.h)
    setSel(hit?.id || null)
    if (!hit) return
    ev.currentTarget.setPointerCapture(ev.pointerId)
    drag.current = { p, hit, corner, before: doc }
  }
  const move = ev => {
    const d = drag.current; if (!d) return
    const p = point(ev), dx = p.x - d.p.x, dy = p.y - d.p.y, o = d.hit
    const change = d.corner ? { w: Math.max(20, o.w + dx), h: Math.max(20, o.h + dy) } : { x: o.x + dx, y: o.y + dy }
    d.moved = true
    setHist(h => ({ ...h, doc: { ...h.doc, els: h.doc.els.map(e => e.id === o.id ? { ...o, ...change } : e) } }))
  }
  const up = () => { const d = drag.current; drag.current = null; if (d?.moved) setHist(h => ({ ...h, past: [...h.past.slice(-50), d.before], next: [] })) }

  const upload = (ev, replace) => {
    const f = ev.target.files[0]; ev.target.value = ''
    if (!f) return
    if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 8e6) return toast.error('Use a JPG, PNG or WebP under 8 MB')
    const r = new FileReader()
    r.onload = () => replace ? patch({ src: r.result }) : add(IMG(doc.W * 0.25, doc.H * 0.25, doc.W * 0.5, doc.W * 0.5, { src: r.result }))
    r.readAsDataURL(f)
  }
  const download = async type => {
    try {
      const c = document.createElement('canvas')
      await render(doc, c, poster ? 1 : 2)
      if (type === 'pdf') {
        const { jsPDF } = await import('jspdf')
        const a4 = Math.abs(Math.max(doc.W, doc.H) / Math.min(doc.W, doc.H) - Math.SQRT2) < 0.01
        const [w, h] = a4 ? (doc.W > doc.H ? [297, 210] : [210, 297]) : [doc.W * 25.4 / 150, doc.H * 25.4 / 150]
        const pdf = new jsPDF({ unit: 'mm', format: [w, h], orientation: w > h ? 'l' : 'p' })
        pdf.addImage(c.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, w, h); pdf.save('design.pdf')
      } else {
        const a = document.createElement('a'); a.href = c.toDataURL(type === 'jpg' ? 'image/jpeg' : 'image/png', 0.95); a.download = `design.${type}`; a.click()
      }
    } catch { toast.error('Export failed. Try a smaller size or image.') }
  }
  const saveLocal = () => { try { localStorage.setItem(storeKey, JSON.stringify(doc)); toast.success('Saved on this device') } catch { toast.error('Too large to save. Download it instead.') } }
  const B = (label, fn, off) => <button key={label} className="btn btn-outline" disabled={off} onClick={fn}>{label}</button>
  const color = (label, value, fn) => <label>{label}<input type="color" value={value} onChange={e => fn(e.target.value)} /></label>
  const range = (label, key, min, max, step, def) => <label>{label}<input type="range" min={min} max={max} step={step} value={el[key] ?? def} onChange={e => patch({ [key]: Number(e.target.value) })} /></label>

  return (
    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', alignItems: 'start' }}>
      <div style={{ overflow: 'auto', maxHeight: '80vh', background: '#e9e9e9', borderRadius: 12, padding: 12 }}>
        <div style={{ position: 'relative', width: `${zoom}%`, margin: '0 auto' }}>
          <canvas ref={canvas} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ width: '100%', display: 'block', touchAction: el ? 'none' : 'auto' }} />
          {el && <div style={{ position: 'absolute', pointerEvents: 'none', border: '2px dashed #C8102E', left: `${el.x / doc.W * 100}%`, top: `${el.y / doc.H * 100}%`, width: `${el.w / doc.W * 100}%`, height: `${el.h / doc.H * 100}%` }}><span style={{ position: 'absolute', right: -9, bottom: -9, width: 18, height: 18, borderRadius: 9, background: '#C8102E' }} /></div>}
        </div>
      </div>
      <div className="rg-page">
        <div className="rg-row">{B('Templates', back)}{B('Undo', undo, !hist.past.length)}{B('Redo', redo, !hist.next.length)}{B('Reset', () => commit(start))}{B('Zoom −', () => setZoom(z => Math.max(40, z - 20)))}{B('Zoom +', () => setZoom(z => Math.min(240, z + 20)))}</div>
        <div className="rg-row">
          {B('Add text', () => add(T('Your text', doc.W * 0.1, doc.H * 0.45, doc.W * 0.8, doc.W * 0.06, '#111111')))}
          {['SALE', 'HOT DEAL', '50% OFF', 'LIMITED OFFER'].filter(() => poster).map(s => B(s, () => add(T(s, doc.W * 0.2, doc.H * 0.1, doc.W * 0.6, doc.W * 0.1, '#C8102E', { bold: true, font: 'Bebas Neue' }))))}
          {['rect', 'ellipse'].map(type => B(type === 'rect' ? 'Add box' : 'Add circle', () => add({ id: uid(), type, x: doc.W * 0.3, y: doc.H * 0.3, w: doc.W * 0.3, h: doc.W * 0.3, fill: '#C8102E', opacity: 1 })))}
          {!poster && B('Watermark', () => add(T('CONFIDENTIAL', doc.W * 0.1, doc.H * 0.5, doc.W * 0.8, 130, '#999999', { opacity: 0.15, bold: true })))}
        </div>
        <label>Add a photo or logo<input type="file" accept="image/*" onChange={e => upload(e)} /></label>
        <div className="rg-row">{color('Background', doc.bg, v => commit({ ...doc, bg: v }))}{color('Gradient end', doc.bg2 || doc.bg, v => commit({ ...doc, bg2: v }))}{B('No gradient', () => commit({ ...doc, bg2: '' }))}</div>
        {poster && <><label>Size<select className="input-base" value="" onChange={e => resizeDoc(...FORMATS[e.target.value])}><option value="" disabled>{Math.round(doc.W)} × {Math.round(doc.H)}</option>{Object.keys(FORMATS).map(k => <option key={k}>{k}</option>)}</select></label>
          <div className="rg-row">{['W', 'H'].map(k => <label key={`${k}${doc[k]}`}>{k === 'W' ? 'Width' : 'Height'}<input className="input-base" type="number" defaultValue={doc[k]} onBlur={e => { const v = Math.min(4000, Math.max(200, Number(e.target.value) || doc[k])); if (v !== doc[k]) resizeDoc(k === 'W' ? v : doc.W, k === 'H' ? v : doc.H) }} /></label>)}</div></>}
        {!el ? <p>Tap anything on the design to edit it. Drag to move; drag the red dot to resize.</p> : <>
          <h2>Selected {el.type === 'rect' ? 'shape' : el.type}</h2>
          {el.type === 'text' && <>
            <textarea className="input-base" aria-label="Text" rows={3} value={el.text} onChange={e => patch({ text: e.target.value })} />
            <select className="input-base" aria-label="Font" value={el.font} onChange={e => patch({ font: e.target.value })}>{FONTS.map(f => <option key={f}>{f}</option>)}</select>
            {range('Font size', 'size', 12, 320, 1)}{range('Line spacing', 'line', 0.9, 2.2, 0.05)}
            <div className="rg-row">{B('Bold', () => patch({ bold: !el.bold }))}{B('Italic', () => patch({ italic: !el.italic }))}{['left', 'center', 'right'].map(a => B(`Text ${a}`, () => patch({ align: a })))}</div>
          </>}
          {el.type === 'image' && <><label>Replace image<input type="file" accept="image/*" onChange={e => upload(e, true)} /></label>{range('Crop zoom', 'zoom', 1, 3, 0.05, 1)}{B('Remove picture', () => patch({ src: '' }))}</>}
          {(el.type === 'image' || el.type === 'rect') && range('Rounded corners', 'radius', 0, 600, 5, 0)}
          {!el.src && color('Colour', el.fill, v => patch({ fill: v }))}
          {range('Opacity', 'opacity', 0.05, 1, 0.05)}
          <div className="rg-row">{B('Centre across', () => patch({ x: (doc.W - el.w) / 2 }))}{B('Centre down', () => patch({ y: (doc.H - el.h) / 2 }))}{B('Forward', () => layer(1))}{B('Backward', () => layer(-1))}{B('Duplicate', () => add({ ...el, id: uid(), x: el.x + 30, y: el.y + 30 }))}{B('Delete', () => { commit({ ...doc, els: doc.els.filter(e => e.id !== sel) }); setSel(null) })}</div>
        </>}
        <h2>Finish</h2>
        <div className="rg-row">{['png', 'jpg', 'pdf'].map(t => B(t.toUpperCase(), () => download(t)))}{B('Save draft', saveLocal)}</div>
      </div>
    </div>
  )
}

function Studio({ slug, title, text, templates, poster }) {
  const [start, setStart] = useState(null)
  const [cat, setCat] = useState('All')
  const storeKey = `rg-design-${slug}`
  const saved = useMemo(() => { try { return JSON.parse(localStorage.getItem(storeKey)) } catch { return null } }, [storeKey, start])
  const cats = ['All', ...new Set(templates.map(t => t.category))]
  return (
    <PageWrapper>
      <SEO path={`/tools/${slug}`} title={title} description={text} />
      <link rel="stylesheet" href={FONT_URL} />
      <section style={{ padding: '2rem 1rem' }}>
        <div className="container" style={{ display: 'grid', gap: '1rem' }}>
          <h1 style={{ fontSize: '1.8rem' }}>{title}</h1><p>{text}</p>
          {start ? <Editor start={start} poster={poster} storeKey={storeKey} back={() => window.confirm('Leave this design? Save a draft first to keep it.') && setStart(null)} /> : <>
            {saved && <button className="btn btn-primary" onClick={() => setStart(saved)}>Continue saved draft</button>}
            {cats.length > 2 && <select className="input-base" aria-label="Category" value={cat} onChange={e => setCat(e.target.value)}>{cats.map(c => <option key={c}>{c}</option>)}</select>}
            <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
              {templates.filter(t => cat === 'All' || t.category === cat).map(t => <button key={t.id} onClick={() => setStart(t.make())} style={{ border: '1px solid #ddd', borderRadius: 12, overflow: 'hidden', padding: 0, background: '#fff', cursor: 'pointer' }}><Thumb t={t} /><span style={{ display: 'block', padding: 8 }}>{t.name}</span></button>)}
            </div>
          </>}
        </div>
      </section>
    </PageWrapper>
  )
}

export const PosterCreator = () => <Studio slug="poster" title="Offer Poster Creator" text="Pick a template, change anything, and download your poster. Your images stay on your device." templates={POSTERS} poster />
export const LetterheadCreator = () => <Studio slug="letterhead" title="Business Letterhead Creator" text="Design an A4 letterhead with your logo and details, then download it." templates={LETTERHEADS} />
