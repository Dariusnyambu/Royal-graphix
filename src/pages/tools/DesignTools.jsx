import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'

import { LogoCut, PaletteExtras } from '@/components/tools/Extras'
import Brush from '@/components/tools/Brush'
import { toHsl } from '@/lib/color'

const Page = ({ slug, title, text, children }) => (
  <PageWrapper><SEO path={`/tools/${slug}`} title={title} description={text} />
    <section style={{ padding: '3rem 1.25rem' }}><div className="rg-page"><h1>{title}</h1><p>{text}</p>{children}</div></section></PageWrapper>
)
const Input = ({ label, ...p }) => <label>{label}<input className="input-base" {...p} /></label>
const Pick = ({ label, value, onChange, options }) => <label>{label}<select className="input-base" value={value} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o}>{o}</option>)}</select></label>
const copy = t => navigator.clipboard.writeText(t).then(() => toast.success('Copied'), () => toast.error('Copy failed'))
const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000) }
const store = key => { try { return JSON.parse(localStorage.getItem(key)) || [] } catch { return [] } }
const keep = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); toast.success('Saved') } catch { toast.error('Could not save') } }
const loadImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
const isImage = f => /^image\/(png|jpeg|webp)$/.test(f.type) && f.size < 15e6
const checker = 'repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 20px 20px'

const SIZES = { A3: [297, 420], A4: [210, 297], A5: [148, 210], 'Business card': [85, 55], Flyer: [99, 210], Poster: [450, 640] }
export function PrintSize() {
  const [px, setPx] = useState({ w: 2480, h: 3508 })
  const [dpi, setDpi] = useState(300)
  const [size, setSize] = useState('A4')
  const file = async e => {
    const f = e.target.files[0]; if (!f) return
    if (!isImage(f)) return toast.error('Use a JPG, PNG or WebP under 15 MB')
    const url = URL.createObjectURL(f)
    try { const i = await loadImage(url); setPx({ w: i.naturalWidth, h: i.naturalHeight }) } catch { toast.error('Could not read that image') }
    URL.revokeObjectURL(url)
  }
  const d = Math.max(1, Number(dpi) || 1), [short, long] = [...SIZES[size]].sort((a, b) => a - b)
  const ppi = Math.round(Math.min(Math.min(px.w, px.h) / (short / 25.4), Math.max(px.w, px.h) / (long / 25.4)))
  return (
    <Page slug="print-size" title="Print Size and DPI Calculator" text="Upload an image or type pixel sizes. Nothing leaves your device.">
      <Input label="Image (optional)" type="file" accept="image/*" onChange={file} />
      <div className="rg-row">{['w', 'h'].map(k => <Input key={k} label={k === 'w' ? 'Width (px)' : 'Height (px)'} type="number" min="1" value={px[k]} onChange={e => setPx({ ...px, [k]: Number(e.target.value) })} />)}<Input label="DPI" type="number" min="1" value={dpi} onChange={e => setDpi(e.target.value)} /><Pick label="Print size" value={size} onChange={setSize} options={Object.keys(SIZES)} /></div>
      <p>At {d} DPI: <b>{[['in', 1], ['cm', 2.54], ['mm', 25.4]].map(([u, m]) => `${(px.w / d * m).toFixed(2)} × ${(px.h / d * m).toFixed(2)} ${u}`).join(' | ')}</b></p>
      <p>On {size} ({short} × {long} mm): <b>{ppi} PPI, {ppi >= 300 ? 'excellent' : ppi >= 150 ? 'usable, best viewed at a distance' : 'too low, it may look blurry'}</b></p>
      <p>For 300 DPI you need at least {Math.ceil(short / 25.4 * 300)} × {Math.ceil(long / 25.4 * 300)} px. Proportions that differ will need cropping.</p>
    </Page>
  )
}

const hex = (h, s, l) => { const a = s * Math.min(l, 100 - l) / 10000; const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }; return `#${f(0)}${f(8)}${f(4)}` }
const SCHEMES = { Complementary: [0, 0, 180, 180, 0], Analogous: [-30, -15, 0, 15, 30], Triadic: [0, 120, 240, 0, 120], Monochromatic: [0, 0, 0, 0, 0] }
const make = (scheme, base) => { const h = base ?? Math.random() * 360; return SCHEMES[scheme].map((o, i) => { const c = [Math.round((h + o + 360) % 360), 55 + Math.round(Math.random() * 30), 25 + i * 14]; return { hex: hex(...c), hsl: `hsl(${c[0]}, ${c[1]}%, ${c[2]}%)` } }) }
const rgb = x => `rgb(${[1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)).join(', ')})`
export function PaletteTool() {
  const [scheme, setScheme] = useState('Complementary')
  const [colors, setColors] = useState(() => make('Complementary'))
  const [favs, setFavs] = useState(() => store('rg-palettes'))
  const regen = s => setColors(old => make(s).map((c, i) => old[i].locked ? old[i] : c))
  const gradient = `linear-gradient(90deg, ${colors[0].hex}, ${colors[2].hex}, ${colors[4].hex})`
  const png = () => { const c = document.createElement('canvas'); c.width = 1000; c.height = 300; const x = c.getContext('2d'); colors.forEach((k, i) => { x.fillStyle = k.hex; x.fillRect(i * 200, 0, 200, 300); x.fillStyle = '#fff'; x.fillRect(i * 200 + 40, 250, 120, 30); x.fillStyle = '#000'; x.font = '18px sans-serif'; x.fillText(k.hex, i * 200 + 60, 271) }); c.toBlob(b => save(b, 'palette.png')) }
  const pdf = async () => {
    const { jsPDF } = await import('jspdf'); const d = new jsPDF()
    colors.forEach((c, i) => { d.setFillColor(c.hex); d.rect(15, 20 + i * 45, 50, 38, 'F'); d.text([c.hex, rgb(c.hex), c.hsl], 75, 32 + i * 45) })
    d.save('palette.pdf')
  }
  return (
    <Page slug="palette" title="Colour Palette Generator" text="Lock the colours you like and regenerate the rest.">
      <Pick label="Scheme" value={scheme} onChange={s => { setScheme(s); regen(s) }} options={Object.keys(SCHEMES)} />
      <div className="rg-row">{colors.map((c, i) => <div key={i} style={{ display: 'grid', gap: 4, fontSize: 12 }}><div style={{ background: c.hex, height: 90, borderRadius: 10 }} />{[c.hex, rgb(c.hex), c.hsl].map(v => <button key={v} onClick={() => copy(v)} style={{ border: 0, background: 'none', cursor: 'pointer', minHeight: 28 }}>{v}</button>)}<button className="btn btn-outline" onClick={() => setColors(l => l.map((k, n) => n === i ? { ...k, locked: !k.locked } : k))}>{c.locked ? 'Unlock' : 'Lock'}</button></div>)}</div>
      <div role="img" aria-label="Colour wheel. Click to choose a base colour." onClick={e => { const b = e.currentTarget.getBoundingClientRect(); const h = (Math.atan2(e.clientX - b.left - b.width / 2, b.top + b.height / 2 - e.clientY) * 180 / Math.PI + 360) % 360; setColors(old => make(scheme, h).map((c, i) => old[i].locked ? old[i] : c)) }} style={{ position: 'relative', width: 200, height: 200, margin: '0 auto', borderRadius: '50%', cursor: 'crosshair', background: 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)' }}>
        {colors.map((c, i) => { const a = toHsl(c.hex)[0] * Math.PI / 180, r = 85 - i * 12; return <span key={i} style={{ position: 'absolute', left: 92 + Math.sin(a) * r, top: 92 - Math.cos(a) * r, width: 16, height: 16, borderRadius: 8, border: '2px solid #fff', background: c.hex }} /> })}
      </div>
      <div style={{ height: 50, borderRadius: 10, background: gradient }} />
      <div className="rg-row"><button className="btn btn-primary" onClick={() => regen(scheme)}>Generate</button><button className="btn btn-outline" onClick={() => copy(`background: ${gradient};`)}>Copy gradient</button><button className="btn btn-outline" onClick={() => save(new Blob([`:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join('\n')}\n}\n`], { type: 'text/css' }), 'palette.css')}>Export CSS</button><button className="btn btn-outline" onClick={png}>Export PNG</button><button className="btn btn-outline" onClick={pdf}>Export PDF</button><button className="btn btn-outline" onClick={() => { const n = [colors.map(c => ({ ...c, locked: false })), ...favs].slice(0, 10); setFavs(n); keep('rg-palettes', n) }}>Save favourite</button></div>
      <h2>Preview on designs</h2>
      <div className="rg-row">
        <div style={{ background: '#fff', border: '1px solid #ddd', borderRadius: 10, overflow: 'hidden', color: '#111' }}><div style={{ background: colors[0].hex, color: '#fff', padding: 8 }}>Website</div><div style={{ background: colors[4].hex, padding: 20 }}><b>Grow your business</b><br /><span style={{ display: 'inline-block', marginTop: 8, padding: '4px 12px', borderRadius: 20, background: colors[1].hex, color: '#fff' }}>Get started</span></div></div>
        <div style={{ background: colors[0].hex, color: '#fff', borderRadius: 10, padding: 16, borderBottom: `10px solid ${colors[2].hex}` }}><b>Jane Doe</b><br />Business card<br />0712 345 678</div>
        <div style={{ background: `linear-gradient(160deg, ${colors[1].hex}, ${colors[0].hex})`, color: '#fff', borderRadius: 10, padding: 24, textAlign: 'center', fontSize: 28, fontWeight: 700 }}>SALE<br /><span style={{ fontSize: 14 }}>Social poster</span></div>
        <div style={{ display: 'grid', placeItems: 'center', background: '#fff', borderRadius: 10, padding: 16, color: colors[0].hex, fontWeight: 700 }}><span style={{ width: 56, height: 56, borderRadius: 16, background: colors[1].hex, border: `8px solid ${colors[3].hex}` }} />LOGO</div>
      </div>
      <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #ddd', textAlign: 'center' }}><div style={{ background: colors[0].hex, color: '#fff', padding: 36 }}><h3 style={{ color: '#fff' }}>Your landing page headline</h3><span style={{ display: 'inline-block', marginTop: 12, padding: '8px 20px', borderRadius: 30, background: colors[2].hex }}>Call to action</span></div><div className="rg-row" style={{ padding: 16, background: '#fff' }}>{[1, 3, 4].map(i => <div key={i} style={{ height: 60, borderRadius: 8, background: colors[i].hex }} />)}</div></div>
      <PaletteExtras onHex={x => setColors(make(scheme, toHsl(x)[0]).map((c, i) => i ? c : { hex: x.toLowerCase(), hsl: `hsl(${toHsl(x).join(', ').replace(/, (\d+)/g, ', $1%')})` }))} onColours={list => setColors(Array.from({ length: 5 }, (_, i) => { const x = list[i % list.length], [h, s, l] = toHsl(x); return { hex: x, hsl: `hsl(${h}, ${s}%, ${l}%)` } }))} />
      {favs.map((p, i) => <button key={i} aria-label={`Use saved palette ${i + 1}`} onClick={() => setColors(p)} style={{ display: 'flex', height: 36, border: 0, padding: 0, cursor: 'pointer' }}>{p.map((c, n) => <span key={n} style={{ flex: 1, background: c.hex }} />)}</button>)}
    </Page>
  )
}

const PAIRS = { 'Branding: Poppins + Inter': ['Poppins', 'Inter'], 'Posters: Bebas Neue + Montserrat': ['Bebas Neue', 'Montserrat'], 'Documents: Merriweather + Source Sans 3': ['Merriweather', 'Source Sans 3'], 'Social: Oswald + Open Sans': ['Oswald', 'Open Sans'], 'Elegant: Playfair Display + Lato': ['Playfair Display', 'Lato'], 'Luxury: Cormorant Garamond + Jost': ['Cormorant Garamond', 'Jost'], 'Corporate: IBM Plex Sans + IBM Plex Serif': ['IBM Plex Sans', 'IBM Plex Serif'], 'Editorial: Libre Baskerville + Karla': ['Libre Baskerville', 'Karla'], 'Rounded: Nunito + Quicksand': ['Nunito', 'Quicksand'], 'Geometric: Outfit + DM Sans': ['Outfit', 'DM Sans'], 'Script: Dancing Script + Raleway': ['Dancing Script', 'Raleway'], 'Handwritten: Caveat + Work Sans': ['Caveat', 'Work Sans'], 'Creative: Abril Fatface + Rubik': ['Abril Fatface', 'Rubik'], 'Minimal: Manrope + Inter': ['Manrope', 'Inter'] }
Object.assign(PAIRS, { 'Modern: Space Grotesk + Figtree': ['Space Grotesk', 'Figtree'], 'Classic: EB Garamond + Lora': ['EB Garamond', 'Lora'], 'Elegant: Cinzel + Fauna One': ['Cinzel', 'Fauna One'], 'Display: Anton + Roboto': ['Anton', 'Roboto'], 'Editorial: Fraunces + Newsreader': ['Fraunces', 'Newsreader'], 'Rounded: Fredoka + Varela Round': ['Fredoka', 'Varela Round'], 'Script: Great Vibes + Mulish': ['Great Vibes', 'Mulish'] })
const ALL_FONTS = [...new Set(Object.values(PAIRS).flat())].sort()
const ONE_WEIGHT = ['Bebas Neue', 'Abril Fatface', 'Anton', 'Fauna One', 'Varela Round', 'Great Vibes']
export function FontPairing() {
  const [s, setS] = useState(() => ({ pair: Object.keys(PAIRS)[0], text: 'Your brand, our passion', size: 40, weight: '400', line: 1.5, space: 0 }))
  const [favs, setFavs] = useState(() => store('rg-fonts'))
  const [find, setFind] = useState('')
  const [group, setGroup] = useState('All')
  const matches = Object.keys(PAIRS).filter(k => (group === 'All' || k.startsWith(`${group}:`)) && k.toLowerCase().includes(find.toLowerCase()))
  const base = PAIRS[s.pair] || PAIRS[Object.keys(PAIRS)[0]]
  const head = s.head || base[0], body = s.body || base[1]
  const href = `https://fonts.googleapis.com/css2?${[head, body].map(f => `family=${f.replace(/ /g, '+')}${ONE_WEIGHT.includes(f) ? '' : ':wght@400;700'}`).join('&')}&display=swap`
  const set = k => e => setS({ ...s, [k]: e.target.value })
  const css = `@import url('${href}');\nh1 { font-family: '${head}', sans-serif; font-size: ${s.size}px; font-weight: ${s.weight}; letter-spacing: ${s.space}px; }\nbody { font-family: '${body}', sans-serif; line-height: ${s.line}; }`
  return (
    <Page slug="fonts" title="Font Pairing Tool" text="Preview open-licence Google Fonts together. Some fonts have one weight only.">
      <link rel="stylesheet" href={href} />
      <div className="rg-row"><Input label="Search fonts" value={find} onChange={e => setFind(e.target.value)} /><Pick label="Category" value={group} onChange={setGroup} options={['All', ...new Set(Object.keys(PAIRS).map(k => k.split(':')[0]))]} /></div>
      <div className="rg-row">{(find || group !== 'All') && matches.map(k => <button key={k} className="btn btn-outline" onClick={() => setS({ ...s, pair: k, head: '', body: '' })}>{k}</button>)}</div>
      {!matches.length && <p>No pairings match.</p>}
      <Pick label="Pairing" value={s.pair} onChange={pair => setS({ ...s, pair, head: '', body: '' })} options={Object.keys(PAIRS)} />
      <div className="rg-row"><Pick label="Heading font" value={head} onChange={v => setS({ ...s, head: v })} options={ALL_FONTS} /><Pick label="Body font" value={body} onChange={v => setS({ ...s, body: v })} options={ALL_FONTS} /><button className="btn btn-outline" onClick={() => { const r = () => ALL_FONTS[Math.floor(Math.random() * ALL_FONTS.length)]; setS({ ...s, head: r(), body: r() }) }}>Random pairing</button></div>
      <Input label="Sample text" value={s.text} onChange={set('text')} />
      <div className="rg-row">{[['size', 'Size', 16, 90, 1], ['weight', 'Weight', 300, 700, 100], ['line', 'Line height', 1, 2.2, 0.1], ['space', 'Letter spacing', -2, 10, 0.5]].map(([k, l, min, max, step]) => <Input key={k} label={`${l}: ${s[k]}`} type="range" min={min} max={max} step={step} value={s[k]} onChange={set(k)} />)}</div>
      <div><div style={{ fontFamily: head, fontSize: Number(s.size), fontWeight: s.weight, letterSpacing: Number(s.space) }}>{s.text}</div><p style={{ fontFamily: body, lineHeight: s.line }}>Body text in {body}. We design websites, logos and posters that help businesses stand out.</p></div>
      <div className="rg-row"><button className="btn btn-primary" onClick={() => copy(css)}>Copy CSS</button><button className="btn btn-outline" onClick={() => { const n = [...new Set([s.pair, ...favs])]; setFavs(n); keep('rg-fonts', n) }}>Save favourite</button></div>
      {favs.map(f => <button key={f} className="btn btn-outline" onClick={() => setS({ ...s, pair: f })}>{f}</button>)}
    </Page>
  )
}

const kb = n => `${(n / 1024).toFixed(0)} KB`
export function Compressor() {
  const [files, setFiles] = useState([])
  const [q, setQ] = useState(0.75)
  const [format, setFormat] = useState('webp')
  const [out, setOut] = useState([])
  useEffect(() => {
    let live = true; const urls = []
    ;(async () => {
      const done = []
      for (const f of files) {
        const before = URL.createObjectURL(f); urls.push(before)
        try {
          const i = await loadImage(before), c = document.createElement('canvas'), x = c.getContext('2d')
          c.width = i.naturalWidth; c.height = i.naturalHeight
          if (format === 'jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height) }
          x.drawImage(i, 0, 0)
          const blob = await new Promise(r => c.toBlob(r, `image/${format}`, Number(q)))
          const after = URL.createObjectURL(blob); urls.push(after)
          done.push({ name: `${f.name.replace(/\.\w+$/, '')}-${done.length + 1}.${blob.type.split('/')[1]}`, size: f.size, blob, before, after })
        } catch { toast.error(`Could not compress ${f.name}`) }
      }
      if (live) setOut(done)
    })()
    return () => { live = false; urls.forEach(u => URL.revokeObjectURL(u)) }
  }, [files, q, format])
  const zip = async () => { const { default: JSZip } = await import('jszip'); const z = new JSZip(); out.forEach(o => z.file(o.name, o.blob)); save(await z.generateAsync({ type: 'blob' }), 'images.zip') }
  return (
    <Page slug="compress" title="Image Compressor" text="Images are processed on your device and never uploaded.">
      <Input label="Images (JPG, PNG, WebP)" type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={e => setFiles([...e.target.files].filter(isImage).slice(0, 20))} />
      <div className="rg-row"><Pick label="Output format" value={format} onChange={setFormat} options={['webp', 'jpeg', 'png']} /><Input label={`Quality: ${Math.round(q * 100)}%`} type="range" min="0.1" max="1" step="0.05" value={q} onChange={e => setQ(e.target.value)} /></div>
      <p>PNG ignores the quality setting. JPEG replaces transparency with white.</p>
      {out.map(o => <div key={o.after} className="card" style={{ padding: '1rem', display: 'grid', gap: 8 }}><div className="rg-row">{[o.before, o.after].map((u, i) => <img key={u} src={u} alt={i ? 'After' : 'Before'} style={{ width: '100%', maxHeight: 180, objectFit: 'contain', background: checker }} />)}</div><p>{kb(o.size)} → {kb(o.blob.size)} ({Math.round((1 - o.blob.size / o.size) * 100)}% smaller)</p><button className="btn btn-outline" onClick={() => save(o.blob, o.name)}>Download</button></div>)}
      {out.length > 1 && <button className="btn btn-primary" onClick={zip}>Download all as ZIP</button>}
    </Page>
  )
}

let model // loaded once, only when first used
export function RemoveBg() {
  const [img, setImg] = useState({})
  const [status, setStatus] = useState('')
  const run = async e => {
    const f = e.target.files[0]; if (!f) return
    if (!isImage(f)) return toast.error('Use a JPG, PNG or WebP under 15 MB')
    const before = URL.createObjectURL(f); setImg({ before }); setStatus('Loading the model…')
    try {
      const { pipeline } = await import('@huggingface/transformers')
      model ||= await pipeline('background-removal', 'Xenova/modnet', { dtype: 'fp32', progress_callback: p => p.status === 'progress' && setStatus(`Downloading model: ${Math.round(p.progress)}%`) })
      setStatus('Removing background…')
      const result = await model(before)
      const blob = await (Array.isArray(result) ? result[0] : result).toBlob('image/png')
      setImg({ before, blob, after: URL.createObjectURL(blob) }); setStatus('')
    } catch (err) { console.error(err); setStatus('This image or browser could not be processed. Try a smaller photo or a newer browser.') }
  }
  return (
    <Page slug="remove-bg" title="Background Remover" text="Works best on photos of people. Your image stays on your device; the model downloads on first use.">
      <Input label="Photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={run} />
      {status && <p role="status">{status}</p>}
      <div className="rg-row">{[img.before, img.after].filter(Boolean).map((u, i) => <img key={u} src={u} alt={i ? 'Background removed' : 'Original'} style={{ width: '100%', background: checker }} />)}</div>
      {img.blob && <button className="btn btn-primary" onClick={() => save(img.blob, 'no-background.png')}>Download PNG</button>}
      {img.after && <Brush original={img.before} result={img.after} />}
      <LogoCut />
    </Page>
  )
}
