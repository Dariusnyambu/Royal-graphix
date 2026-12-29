import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'

export default function QrGenerator() {
  const [text, setText] = useState('')
  const [dark, setDark] = useState('#111111')
  const [light, setLight] = useState('#ffffff')
  const [out, setOut] = useState({})

  useEffect(() => {
    let live = true
    setOut({})
    if (!text.trim()) return
    const opts = { margin: 4, errorCorrectionLevel: 'M', color: { dark, light } }
    Promise.all([QRCode.toDataURL(text, { ...opts, width: 1024 }), QRCode.toString(text, { ...opts, type: 'svg' })])
      .then(([png, svg]) => live && setOut({ png, svg: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` }))
      .catch(() => live && setOut({ error: 'That text is too long for a QR code.' }))
    return () => { live = false }
  }, [text, dark, light])

  return (
    <PageWrapper>
      <SEO path="/tools/qr-code" title="Free QR Code Generator" description="Make a QR code in your brand colours." />
      <section style={{ padding: '3rem 1.25rem' }}>
        <div className="rg-page">
          <h1>QR Code Generator</h1>
          <label>Link or text<textarea className="input-base" rows={3} placeholder="https://yourbusiness.co.ke" value={text} onChange={e => setText(e.target.value)} /></label>
          <div className="rg-row">
            <label>Code colour<input type="color" value={dark} onChange={e => setDark(e.target.value)} /></label>
            <label>Background<input type="color" value={light} onChange={e => setLight(e.target.value)} /></label>
          </div>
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
