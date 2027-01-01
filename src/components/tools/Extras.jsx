import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import Brush from './Brush'
import { contrast } from '@/lib/color'

const read = file => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file) })
const image = async file => { const i = new Image(); i.src = await read(file); await i.decode(); return i }
const valid = (f, mb) => f && /^image\/(png|jpeg|webp)$/.test(f.type) && f.size <= mb * 1048576

export function QrImageUpload({ onUrl }) {
  const [state, setState] = useState('')
  const [preview, setPreview] = useState('')
  const pick = async e => {
    const f = e.target.files[0]
    if (!valid(f, 3)) return f && toast.error('Use a JPG, PNG or WebP under 3 MB')
    const value = await read(f); setPreview(value); onUrl(''); setState('Uploading…')
    try {
      const { data, error } = await supabase.functions.invoke('site-tools', { body: { action: 'qr-upload', value } })
      if (error) {
        const code = error.context?.status
        throw new Error(code === 404 ? 'Upload service not found (404). The site-tools function is not deployed.'
          : code === 401 ? 'Upload was refused (401). Check the function’s JWT setting.'
          : code ? `Upload service error (${code}). Check the function logs in Supabase.`
          : 'Could not reach the upload service. Check that site-tools is deployed and your connection works.')
      }
      if (!data?.file) throw new Error(data?.error || 'Upload failed')
      onUrl(`${window.location.origin}/view/${data.file}`); setState('Uploaded. Anyone with the link or QR code can see this image.')
    } catch (err) { setState(err.message) }
  }
  return <><label>Image to share (public)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} /></label>
    {preview && <img src={preview} alt="Selected" style={{ maxHeight: 200, maxWidth: '100%', margin: '0 auto' }} />}
    {state && <p role="status">{state}</p>}</>
}

export function ImageView() {
  const { file } = useParams()
  const [bad, setBad] = useState(false)
  const url = /^[\w-]+\.(png|jpeg|webp)$/.test(file) ? supabase.storage.from('qr-images').getPublicUrl(file).data.publicUrl : ''
  return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
    {bad || !url ? <p>This image is no longer available.</p> : <img src={url} alt="Shared through a QR code" onError={() => setBad(true)} style={{ maxWidth: '100%' }} />}
  </main>
}

// Removes a flat background by colour, so lettering and thin lines in logos survive
export function LogoCut() {
  const [src, setSrc] = useState(null)
  const [strength, setStrength] = useState(40)
  const [holes, setHoles] = useState(false)
  const [fill, setFill] = useState('')
  const [out, setOut] = useState('')
  useEffect(() => {
    if (!src) return
    const t = setTimeout(() => {
      const c = document.createElement('canvas'), W = c.width = src.naturalWidth, H = c.height = src.naturalHeight
      const x = c.getContext('2d'); x.drawImage(src, 0, 0)
      const img = x.getImageData(0, 0, W, H), d = img.data, bg = [d[0], d[1], d[2]]
      const dist = p => Math.hypot(d[p * 4] - bg[0], d[p * 4 + 1] - bg[1], d[p * 4 + 2] - bg[2])
      const seen = new Uint8Array(W * H), stack = []
      const visit = p => { if (!seen[p] && dist(p) < strength * 1.5) { seen[p] = 1; stack.push(p) } }
      if (holes) for (let p = 0; p < W * H; p++) visit(p)
      else { for (let i = 0; i < W; i++) { visit(i); visit((H - 1) * W + i) } for (let j = 0; j < H; j++) { visit(j * W); visit(j * W + W - 1) } }
      while (stack.length) { const p = stack.pop(), i = p % W; if (i) visit(p - 1); if (i < W - 1) visit(p + 1); if (p >= W) visit(p - W); if (p < W * (H - 1)) visit(p + W) }
      for (let p = 0; p < W * H; p++) {
        if (seen[p]) d[p * 4 + 3] = 0
        else if ((seen[p - 1] || seen[p + 1] || seen[p - W] || seen[p + W])) d[p * 4 + 3] *= Math.min(1, dist(p) / (strength * 3 || 1))
      }
      x.putImageData(img, 0, 0)
      if (fill) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = fill; x.fillRect(0, 0, W, H) }
      setOut(c.toDataURL('image/png'))
    }, 150)
    return () => clearTimeout(t)
  }, [src, strength, holes, fill])
  const pick = async e => {
    const f = e.target.files[0]
    if (!valid(f, 8)) return f && toast.error('Use a JPG, PNG or WebP under 8 MB')
    try { const i = await image(f); if (i.naturalWidth * i.naturalHeight > 16e6) return toast.error('Image is too large. Use one under 16 megapixels.'); setSrc(i) } catch { toast.error('Could not read that image') }
  }
  return <>
    <h2>Logos, icons and graphics on a plain background</h2>
    <label>Logo or graphic<input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} /></label>
    <label>Removal strength: {strength}<input type="range" min="5" max="120" value={strength} onChange={e => setStrength(Number(e.target.value))} /></label>
    <label className="rg-check"><input type="checkbox" checked={holes} onChange={e => setHoles(e.target.checked)} /> Also clear enclosed areas, such as inside letters</label>
    <div className="rg-row">{[['', 'Transparent'], ['#ffffff', 'White'], ['#000000', 'Black']].map(([v, l]) => <button key={l} className="btn btn-outline" aria-pressed={fill === v} onClick={() => setFill(v)}>{l}</button>)}<label>Custom<input type="color" value={fill || '#C8102E'} onChange={e => setFill(e.target.value)} /></label></div>
    {out && src && <><div className="rg-row">{[src.src, out].map((u, i) => <img key={i} src={u} alt={i ? 'Result' : 'Original'} style={{ width: '100%', background: 'repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 20px 20px' }} />)}</div><a className="btn btn-primary" href={out} download="logo.png">Download PNG</a><Brush original={src.src} result={out} /></>}
  </>
}

export function PaletteExtras({ onHex, onColours }) {
  const [hex, setHex] = useState('#C8102E')
  const [fg, setFg] = useState('#111111')
  const [bg, setBg] = useState('#ffffff')
  const ratio = contrast(fg, bg)
  const extract = async e => {
    const f = e.target.files[0]
    if (!valid(f, 10)) return f && toast.error('Use a JPG, PNG or WebP under 10 MB')
    try {
      const i = await image(f), c = document.createElement('canvas'); c.width = c.height = 80
      const x = c.getContext('2d'); x.drawImage(i, 0, 0, 80, 80)
      const d = x.getImageData(0, 0, 80, 80).data, bins = {}
      for (let p = 0; p < d.length; p += 4) { if (d[p + 3] < 128) continue; const k = [d[p], d[p + 1], d[p + 2]].map(v => v >> 5).join(); const b = bins[k] ||= [0, 0, 0, 0]; b[0]++; b[1] += d[p]; b[2] += d[p + 1]; b[3] += d[p + 2] }
      onColours(Object.values(bins).sort((a, b) => b[0] - a[0]).slice(0, 5).map(([n, ...s]) => `#${s.map(v => Math.round(v / n).toString(16).padStart(2, '0')).join('')}`))
    } catch { toast.error('Could not read that image') }
  }
  return <>
    <h2>Start from your own colour or image</h2>
    <label>HEX code<input className="input-base" value={hex} onChange={e => setHex(e.target.value)} /></label>
    <button className="btn btn-outline" onClick={() => /^#[0-9a-f]{6}$/i.test(hex) ? onHex(hex) : toast.error('Enter a code like #C8102E')}>Build palette from this colour</button>
    <label>Extract colours from an image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={extract} /></label>
    <h2>Contrast checker</h2>
    <div className="rg-row"><label>Text<input type="color" value={fg} onChange={e => setFg(e.target.value)} /></label><label>Background<input type="color" value={bg} onChange={e => setBg(e.target.value)} /></label></div>
    <p style={{ color: fg, background: bg, padding: 16, borderRadius: 10 }}>Sample text on your background</p>
    <p><b>{ratio.toFixed(2)} : 1</b>. {[['AA normal', 4.5], ['AA large', 3], ['AAA normal', 7], ['AAA large', 4.5]].map(([l, m]) => `${l}: ${ratio >= m ? 'pass' : 'fail'}`).join(', ')}{ratio < 4.5 && '. Use a darker text or lighter background, or the reverse.'}</p>
  </>
}
