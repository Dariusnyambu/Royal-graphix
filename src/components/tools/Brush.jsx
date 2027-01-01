import { useEffect, useRef, useState } from 'react'

const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })

export default function Brush({ original, result }) {
  const ref = useRef(null), orig = useRef(null), painting = useRef(false)
  const [mode, setMode] = useState('erase')
  const [size, setSize] = useState(30)
  const [zoom, setZoom] = useState(100)
  const [past, setPast] = useState([])
  const [next, setNext] = useState([])
  const ctx = () => ref.current.getContext('2d', { willReadFrequently: true })
  const snap = () => ctx().getImageData(0, 0, ref.current.width, ref.current.height)
  useEffect(() => {
    let live = true
    Promise.all([load(original), load(result)]).then(([o, r]) => {
      if (!live) return
      orig.current = o; const c = ref.current; c.width = r.naturalWidth; c.height = r.naturalHeight
      ctx().drawImage(r, 0, 0); setPast([]); setNext([])
    }).catch(() => {})
    return () => { live = false }
  }, [original, result])
  const remember = () => { const s = snap(); setPast(p => [...p.slice(-7), s]); setNext([]) }
  const paint = e => {
    const c = ref.current, b = c.getBoundingClientRect(), k = c.width / b.width, x = ctx()
    x.save(); x.beginPath(); x.arc((e.clientX - b.left) * k, (e.clientY - b.top) * k, size * k / 2, 0, 7)
    if (mode === 'erase') { x.globalCompositeOperation = 'destination-out'; x.fill() }
    else { x.clip(); x.drawImage(orig.current, 0, 0, c.width, c.height) }
    x.restore()
  }
  const step = (from, setFrom, setTo) => { const s = from.at(-1), now = snap(); setFrom(from.slice(0, -1)); setTo(l => [...l, now]); ctx().putImageData(s, 0, 0) }
  const edge = soften => {
    remember()
    const img = snap(), d = img.data, W = img.width, a = new Uint8ClampedArray(d.length / 4).map((_, i) => d[i * 4 + 3])
    for (let p = W; p < a.length - W; p++) {
      const near = [a[p], a[p - 1], a[p + 1], a[p - W], a[p + W]]
      d[p * 4 + 3] = soften ? near.reduce((s, v) => s + v) / 5 : Math.min(...near)
    }
    ctx().putImageData(img, 0, 0)
  }
  const B = (label, fn, off, on) => <button className={on ? 'btn btn-primary' : 'btn btn-outline'} disabled={off} onClick={fn}>{label}</button>
  return <>
    <h2>Touch up</h2>
    <div className="rg-row">{B('Erase', () => setMode('erase'), false, mode === 'erase')}{B('Restore', () => setMode('restore'), false, mode === 'restore')}{B('Undo', () => step(past, setPast, setNext), !past.length)}{B('Redo', () => step(next, setNext, setPast), !next.length)}{B('Trim edges', () => edge(false))}{B('Smooth edges', () => edge(true))}</div>
    <div className="rg-row"><label>Brush size<input type="range" min="4" max="120" value={size} onChange={e => setSize(Number(e.target.value))} /></label><label>Zoom: {zoom}%<input type="range" min="100" max="400" step="25" value={zoom} onChange={e => setZoom(Number(e.target.value))} /></label></div>
    <div style={{ overflow: 'auto', maxHeight: '70vh' }}>
      <canvas ref={ref} style={{ width: `${zoom}%`, touchAction: 'none', cursor: 'crosshair', background: 'repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 20px 20px' }}
        onPointerDown={e => { if (!orig.current) return; remember(); painting.current = true; e.currentTarget.setPointerCapture(e.pointerId); paint(e) }}
        onPointerMove={e => painting.current && paint(e)} onPointerUp={() => { painting.current = false }} onPointerCancel={() => { painting.current = false }} />
    </div>
    {B('Download touched-up PNG', () => ref.current.toBlob(b => { const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = 'touched-up.png'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 2000) }))}
  </>
}
