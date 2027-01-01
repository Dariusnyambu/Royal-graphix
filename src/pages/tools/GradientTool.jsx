import { useState } from 'react'
import toast from 'react-hot-toast'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'

const DATA = 'Sunset:ff5f6d-ffc371,f83600-f9d423,355c7d-6c5b7b-c06c84|Ocean:2193b0-6dd5ed,000046-1cb5e0,02aab0-00cdac|Nature and Forest:134e5e-71b280,56ab2f-a8e063,0f3443-34e89e|Pastel:fbc2eb-a6c1ee,ffecd2-fcb69f,a1c4fd-c2e9fb|Neon:ff00cc-333399,00f260-0575e6,f7ff00-db36a4|Luxury Gold:bf953f-fcf6ba-b38728,8e793e-ead7a1,000000-c9a227|Corporate:0f2027-2c5364,1e3c72-2a5298,283048-859398|Dark and Elegant:000000-434343,141e30-243b55,16222a-3a6073|Warm:ff512f-dd2476,f12711-f5af19,ee0979-ff6a00|Cool:2b5876-4e4376,43cea2-185a9d,89f7fe-66a6ff|Purple and Violet:41295a-2f0743,8e2de2-4a00e0,654ea3-eaafc8|Pink:ec008c-fc6767,ff9a9e-fecfef,f857a6-ff5858|Blue:0052d4-6fb1fc,1a2980-26d0ce,4facfe-00f2fe|Green:11998e-38ef7d,0ba360-3cba92,004d40-a5d6a7|Orange and Yellow:f7971e-ffd200,ff8008-ffc837,f09819-edde5d|Metallic:757f9a-d7dde8,bdc3c7-2c3e50,b79891-94716b|Retro:fc4a1a-f7b733,3f5efb-fc466b,e96443-904e95|Minimalist:ece9e6-ffffff,e0eafc-cfdef3,f5f7fa-c3cfe2|Mesh:ff6b6b-ffd93d-6bcb77-4d96ff,c8102e-111111-ff8fa3-ffffff|Multicolour:12c2e9-c471ed-f64f59,fc5c7d-6a82fb-05dfd7,ff0844-ffb199-00c6fb'
  .split('|').map(s => { const [name, list] = s.split(':'); return [name, list.split(',').map(g => g.split('-').map(c => `#${c}`))] })
const stopsOf = list => list.map((c, i) => ({ c, p: Math.round(i / (list.length - 1) * 100) }))
const SPOTS = [[15, 20], [85, 15], [80, 85], [20, 80], [50, 50]]
const css = (stops, type, angle) => {
  if (type === 'mesh') return [...stops.slice(1).map((s, i) => `radial-gradient(circle at ${SPOTS[i % 5][0]}% ${SPOTS[i % 5][1]}%, ${s.c} 0%, transparent 60%)`), stops[0].c].join(', ')
  const list = [...stops].sort((a, b) => a.p - b.p).map(s => `${s.c} ${s.p}%`).join(', ')
  return type === 'radial' ? `radial-gradient(circle, ${list})` : `linear-gradient(${angle}deg, ${list})`
}
function download(stops, type, angle) {
  const c = document.createElement('canvas'), W = c.width = 1920, H = c.height = 1080, x = c.getContext('2d')
  const paint = g => { x.fillStyle = g; x.fillRect(0, 0, W, H) }
  if (type === 'mesh') {
    paint(stops[0].c)
    stops.slice(1).forEach((s, i) => { const [a, b] = SPOTS[i % 5], px = W * a / 100, py = H * b / 100, r = Math.hypot(Math.max(px, W - px), Math.max(py, H - py)); const g = x.createRadialGradient(px, py, 0, px, py, r * 0.6); g.addColorStop(0, s.c); g.addColorStop(1, `${s.c}00`); paint(g) })
  } else {
    const a = angle * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), len = (Math.abs(W * dx) + Math.abs(H * dy)) / 2
    const g = type === 'radial' ? x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2) : x.createLinearGradient(W / 2 - dx * len, H / 2 - dy * len, W / 2 + dx * len, H / 2 + dy * len)
    stops.forEach(s => g.addColorStop(s.p / 100, s.c)); paint(g)
  }
  const l = document.createElement('a'); l.href = c.toDataURL(); l.download = 'gradient.png'; l.click()
}
const random = () => `#${Math.floor(Math.random() * 16777216).toString(16).padStart(6, '0')}`
const read = () => { try { return JSON.parse(localStorage.getItem('rg-gradients')) || [] } catch { return [] } }

export default function GradientTool() {
  const [g, setG] = useState({ stops: stopsOf(DATA[0][1][0]), type: 'linear', angle: 135 })
  const [cat, setCat] = useState(0)
  const [favs, setFavs] = useState(read)
  const code = css(g.stops, g.type, g.angle)
  const stop = (i, p) => setG({ ...g, stops: g.stops.map((s, n) => n === i ? { ...s, ...p } : s) })
  const copy = t => navigator.clipboard.writeText(t).then(() => toast.success('Copied'), () => toast.error('Copy failed'))
  const swatch = (v, key) => <button key={key} aria-label="Use this gradient" onClick={() => setG(v)} style={{ height: 70, border: 0, borderRadius: 10, cursor: 'pointer', background: css(v.stops, v.type, v.angle) }} />
  return (
    <PageWrapper>
      <SEO path="/tools/gradient" title="Gradient Generator" description="Make, copy and download CSS gradients." />
      <section style={{ padding: '3rem 1.25rem' }}><div className="rg-page">
        <h1>Gradient Generator</h1>
        <div style={{ height: 220, borderRadius: 14, background: code }} />
        <label>Category<select className="input-base" value={cat} onChange={e => setCat(Number(e.target.value))}>{DATA.map(([n], i) => <option key={n} value={i}>{n}</option>)}</select></label>
        <div className="rg-row">{DATA[cat][1].map((l, i) => swatch({ stops: stopsOf(l), type: DATA[cat][0] === 'Mesh' ? 'mesh' : 'linear', angle: 135 }, i))}</div>
        <div className="rg-row"><label>Type<select className="input-base" value={g.type} onChange={e => setG({ ...g, type: e.target.value })}><option value="linear">Linear</option><option value="radial">Radial</option><option value="mesh">Mesh</option></select></label><label>Angle: {g.angle}°<input type="range" min="0" max="360" value={g.angle} onChange={e => setG({ ...g, angle: Number(e.target.value) })} /></label></div>
        {g.stops.map((s, i) => <div key={i} className="rg-row"><input type="color" aria-label="Stop colour" value={s.c} onChange={e => stop(i, { c: e.target.value })} /><input type="range" aria-label="Stop position" min="0" max="100" value={s.p} onChange={e => stop(i, { p: Number(e.target.value) })} /><button className="btn btn-outline" onClick={() => copy(`${s.c} | rgb(${[1, 3, 5].map(n => parseInt(s.c.slice(n, n + 2), 16)).join(', ')})`)}>{s.c}</button><button className="btn btn-outline" disabled={g.stops.length < 3} onClick={() => setG({ ...g, stops: g.stops.filter((_, n) => n !== i) })}>Remove</button></div>)}
        <div className="rg-row"><button className="btn btn-outline" disabled={g.stops.length > 5} onClick={() => setG({ ...g, stops: [...g.stops, { c: random(), p: 100 }] })}>Add colour</button><button className="btn btn-primary" onClick={() => setG({ ...g, stops: stopsOf(Array.from({ length: 2 + Math.floor(Math.random() * 3) }, random)) })}>Random</button></div>
        <code style={{ overflowWrap: 'anywhere' }}>background: {code};</code>
        <div className="rg-row"><button className="btn btn-outline" onClick={() => copy(`background: ${code};`)}>Copy CSS</button><button className="btn btn-outline" onClick={() => download([...g.stops].sort((a, b) => a.p - b.p), g.type, g.angle)}>Download PNG</button><button className="btn btn-outline" onClick={() => { const n = [g, ...favs].slice(0, 12); setFavs(n); try { localStorage.setItem('rg-gradients', JSON.stringify(n)); toast.success('Saved on this device') } catch { toast.error('Could not save') } }}>Save favourite</button></div>
        {favs.length > 0 && <><h2>Favourites</h2><div className="rg-row">{favs.map(swatch)}</div></>}
      </div></section>
    </PageWrapper>
  )
}
