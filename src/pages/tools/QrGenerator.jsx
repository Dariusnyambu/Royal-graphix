import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'

export default function QrGenerator() {
  const [type, setType] = useState('link')
  const [v, setV] = useState({})
  const esc = s => String(s || '').replace(/([\\;,:"])/g, '\\$1')
  const a = (v.a || '').trim()
  const text = !a ? '' : type === 'wifi' ? `WIFI:T:${v.b ? 'WPA' : 'nopass'};S:${esc(a)};P:${esc(v.b)};;`
    : type === 'contact' ? `BEGIN:VCARD\nVERSION:3.0\nN:${esc(a)}\nFN:${esc(a)}\nTEL:${v.b || ''}\nEMAIL:${v.c || ''}\nEND:VCARD`
    : type === 'phone' ? `tel:${a}` : type === 'email' ? `mailto:${a}` : a
  const [dark, setDark] = useState('#111111')
  const [light, setLight] = useState('#ffffff')
  const [out, setOut] = useState({})

  const [logo, setLogo] = useState('')
  const addLogo = png => new Promise((done, fail) => {
    const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
    Promise.all([load(png), load(logo)]).then(([q, l]) => {
      const c = document.createElement('canvas'); c.width = c.height = q.width
      const x = c.getContext('2d'); x.drawImage(q, 0, 0)
      const s = q.width * 0.18, p = (q.width - s) / 2
      x.fillStyle = '#fff'; x.fillRect(p - 8, p - 8, s + 16, s + 16); x.drawImage(l, p, p, s, s)
      done(c.toDataURL())
    }).catch(fail)
  })
  useEffect(() => {
    let live = true
    setOut({})
    if (!text.trim()) return
    const opts = { margin: 4, errorCorrectionLevel: logo ? 'H' : 'M', color: { dark, light } }
    Promise.all([QRCode.toDataURL(text, { ...opts, width: 1024 }), QRCode.toString(text, { ...opts, type: 'svg' })])
      .then(async ([png, svg]) => [logo ? await addLogo(png) : png, svg]).then(([png, svg]) => live && setOut({ png, svg: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` }))
      .catch(() => live && setOut({ error: 'That text is too long for a QR code.' }))
    return () => { live = false }
  }, [text, dark, light, logo])

  return (
    <PageWrapper>
      <SEO path="/tools/qr-code" title="Free QR Code Generator" description="Make a QR code in your brand colours." />
      <section style={{ padding: '3rem 1.25rem' }}>
        <div className="rg-page">
          <h1>QR Code Generator</h1>
          <label>QR code for<select className="input-base" value={type} onChange={e => { setType(e.target.value); setV({}) }}>
            <option value="link">Link, location or text</option><option value="phone">Phone number</option><option value="email">Email address</option><option value="wifi">Wi-Fi access</option><option value="contact">Contact card</option>
          </select></label>
          {(type === 'wifi' ? [['a', 'Network name'], ['b', 'Password']] : type === 'contact' ? [['a', 'Full name'], ['b', 'Phone'], ['c', 'Email']] : [['a', type === 'link' ? 'Link or text' : type === 'phone' ? 'Phone number' : 'Email address']]).map(([k, l]) => <label key={k}>{l}<input className="input-base" value={v[k] || ''} onChange={e => setV({ ...v, [k]: e.target.value })} /></label>)}
          <div className="rg-row">
            <label>Code colour<input type="color" value={dark} onChange={e => setDark(e.target.value)} /></label>
            <label>Background<input type="color" value={light} onChange={e => setLight(e.target.value)} /></label>
          </div>
          <label>Centre logo (PNG download only)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { const file = e.target.files[0]; if (!file) return setLogo(''); const r = new FileReader(); r.onload = () => setLogo(r.result); r.readAsDataURL(file) }} /></label>
          <p>Use a dark code on a light background, and scan it with a phone before printing.</p>
          {out.error && <p role="alert">{out.error}</p>}
          {out.png && <>
            <img src={out.png} alt="Your QR code" style={{ width: '100%', maxWidth: 280, margin: '0 auto' }} />
            <div className="rg-row">
              <a className="btn btn-primary" href={out.png} download="qr-code.png">Download PNG</a>
              <a className="btn btn-outline" href={out.svg} download="qr-code.svg">Download SVG</a>
            </div>
          </>}
        </div>
      </section>
    </PageWrapper>
  )
}
