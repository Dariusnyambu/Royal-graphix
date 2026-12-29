import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import QRCode from 'qrcode'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'

const Page = ({ path, title, text, children }) => (
  <PageWrapper>
    <SEO path={path} title={title} description={text} />
    <section style={{ padding: '3rem 1.25rem' }}><div className="rg-page"><h1>{title}</h1><p>{text}</p>{children}</div></section>
  </PageWrapper>
)
const kes = n => `KES ${n.toLocaleString('en-KE', { maximumFractionDigits: 2 })}`

export function ProfitCalculator() {
  const [v, setV] = useState({ mode: 'margin', rate: 30 })
  const field = (k, label) => <label key={k}>{label}<input className="input-base" type="number" min="0" value={v[k] ?? ''} onChange={e => setV({ ...v, [k]: e.target.value })} /></label>
  const num = k => Math.max(0, Number(v[k]) || 0)
  const cost = ['materials', 'labour', 'transport', 'packaging', 'other'].reduce((s, k) => s + num(k), 0)
  const r = num('rate') / 100
  const price = v.mode === 'margin' ? (r < 1 ? cost / (1 - r) : null) : cost * (1 + r)
  return (
    <Page path="/tools/profit" title="Profit and Pricing Calculator" text="Work out a selling price from your costs per item.">
      <div className="rg-row">{[['materials', 'Materials'], ['labour', 'Labour'], ['transport', 'Transport'], ['packaging', 'Packaging'], ['other', 'Other costs']].map(([k, l]) => field(k, l))}</div>
      <div className="rg-row">
        <label>Price using<select className="input-base" value={v.mode} onChange={e => setV({ ...v, mode: e.target.value })}><option value="margin">Profit margin (% of selling price)</option><option value="markup">Markup (% added to cost)</option></select></label>
        {field('rate', 'Percentage')}
      </div>
      {price === null ? <p role="alert">A margin must be below 100%.</p> : <div className="card" style={{ padding: '1rem' }}>
        <p>Total cost and break-even price: <b>{kes(cost)}</b></p>
        <p>Recommended selling price: <b>{kes(price)}</b></p>
        <p>Profit per item: <b>{kes(price - cost)}</b></p>
      </div>}
    </Page>
  )
}

export function WhatsAppLink() {
  const [phone, setPhone] = useState('')
  const [msg, setMsg] = useState('')
  const [qr, setQr] = useState('')
  let d = phone.replace(/[\s()+-]/g, '')
  if (/^0[17]\d{8}$/.test(d)) d = `254${d.slice(1)}`
  else if (/^[17]\d{8}$/.test(d)) d = `254${d}`
  const link = /^[1-9]\d{9,14}$/.test(d) ? `https://wa.me/${d}${msg ? `?text=${encodeURIComponent(msg)}` : ''}` : ''
  useEffect(() => {
    let live = true
    setQr('')
    if (link) QRCode.toDataURL(link, { width: 600 }).then(x => live && setQr(x)).catch(() => {})
    return () => { live = false }
  }, [link])
  return (
    <Page path="/tools/whatsapp-link" title="WhatsApp Link Generator" text="Create a click-to-chat link and QR code for your business.">
      <label>Phone number<input className="input-base" inputMode="tel" placeholder="0712 345 678" value={phone} onChange={e => setPhone(e.target.value)} /></label>
      <label>Pre-filled message<textarea className="input-base" rows={3} value={msg} onChange={e => setMsg(e.target.value)} /></label>
      {phone && !link && <p role="alert">Enter a Kenyan number, or include the country code.</p>}
      {link && <>
        {msg && <p style={{ background: '#dcf8c6', color: '#111', padding: 12, borderRadius: 12, whiteSpace: 'pre-wrap', justifySelf: 'end' }}>{msg}</p>}
        <a href={link} target="_blank" rel="noreferrer" style={{ overflowWrap: 'anywhere', color: '#C8102E' }}>{link}</a>
        <button className="btn btn-primary" onClick={() => navigator.clipboard.writeText(link).then(() => toast.success('Link copied'), () => toast.error('Copy failed'))}>Copy link</button>
        {qr && <><img src={qr} alt="QR code for the chat link" style={{ maxWidth: 220, margin: '0 auto' }} /><a className="btn btn-outline" href={qr} download="whatsapp-qr.png">Download QR</a></>}
      </>}
    </Page>
  )
}
