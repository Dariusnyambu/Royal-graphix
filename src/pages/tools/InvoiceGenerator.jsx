import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'
import { lineCents, totals } from '@/lib/invoice'

const day = (add = 0) => { const d = new Date(Date.now() + add * 864e5); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) }
const blank = () => ({ id: crypto.randomUUID(), desc: '', qty: 1, price: '' })
const FIELDS = [
  ['business', 'Business name'], ['contact', 'Business address and contacts', 'area'],
  ['client', 'Client name'], ['clientContact', 'Client contacts', 'area'],
  ['number', 'Invoice number'], ['issued', 'Issue date', 'date'], ['due', 'Due date', 'date'],
  ['payment', 'Payment instructions', 'area'], ['notes', 'Notes and terms', 'area'],
]

export default function InvoiceGenerator() {
  const [f, setF] = useState(() => ({ number: `INV-${day().replaceAll('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`, issued: day(), due: day(14), currency: 'KES', vatRate: 16 }))
  const [items, setItems] = useState(() => [blank()])
  const [vatOn, setVatOn] = useState(false)
  const [logo, setLogo] = useState('')
  const sheet = useRef(null)
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }))
  const edit = (id, k, v) => setItems(l => l.map(i => i.id === id ? { ...i, [k]: v } : i))
  const t = totals(items, vatOn, f.vatRate)
  const money = c => `${f.currency} ${(c / 100).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const upload = e => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 2e6) return toast.error('Choose an image under 2 MB')
    const r = new FileReader()
    r.onload = () => setLogo(r.result)
    r.readAsDataURL(file)
  }

  // Prints only the invoice; "Save as PDF" in the dialog gives a sharp, selectable PDF
  const print = () => {
    const frame = document.createElement('iframe')
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0'
    frame.onload = () => {
      const w = frame.contentWindow
      w.onafterprint = () => frame.remove()
      w.focus(); w.print()
    }
    frame.srcdoc = `<title>${f.number.replace(/[<>&]/g, '')}</title><style>@page{size:A4;margin:14mm}body{margin:0;font-family:Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}tr{break-inside:avoid}</style>${sheet.current.innerHTML}`
    document.body.appendChild(frame)
  }

  const share = async () => {
    const text = `Invoice ${f.number} from ${f.business || 'us'}: ${money(t.total)}, due ${f.due}`
    try {
      if (navigator.share) await navigator.share({ title: f.number, text })
      else { await navigator.clipboard.writeText(text); toast.success('Summary copied') }
    } catch (e) { if (e.name !== 'AbortError') toast.error('Could not share') }
  }

  const cell = { padding: '8px', borderBottom: '1px solid #ddd', textAlign: 'right' }
  const left = { ...cell, textAlign: 'left' }
  const pre = { whiteSpace: 'pre-wrap', margin: '4px 0 16px' }

  return (
    <PageWrapper>
      <SEO path="/tools/invoice" title="Free Invoice Generator" description="Create, print and save professional invoices in KES." />
      <section className="section-px" style={{ padding: '3rem 1.25rem' }}>
        <div className="rg-page" style={{ maxWidth: 1200 }}>
          <h1 style={{ fontSize: '2rem' }}>Invoice Generator</h1>
          <p style={{ marginBottom: '2rem' }}>Fill in your details and check the preview. To download, press the button and choose “Save as PDF”. Nothing is stored, so save before leaving.</p>
          <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', alignItems: 'start' }}>
            <div style={{ display: 'grid', gap: '0.8rem' }}>
              <label>Logo<input type="file" accept="image/*" onChange={upload} className="input-base" /></label>
              {FIELDS.map(([k, label, type]) => (
                <label key={k}>{label}
                  {type === 'area'
                    ? <textarea className="input-base" rows={2} value={f[k] || ''} onChange={set(k)} />
                    : <input className="input-base" type={type || 'text'} value={f[k] || ''} onChange={set(k)} />}
                </label>
              ))}
              <label>Brand colour<input type="color" value={f.color || '#C8102E'} onChange={set('color')} /></label>
              <label>Currency
                <select className="input-base" value={f.currency} onChange={set('currency')}>
                  {['KES', 'USD', 'EUR', 'GBP', 'UGX', 'TZS'].map(c => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label><input type="checkbox" checked={vatOn} onChange={e => setVatOn(e.target.checked)} /> Add VAT</label>
              {vatOn && <label>VAT rate (%)<input className="input-base" type="number" min="0" value={f.vatRate} onChange={set('vatRate')} /></label>}
              <h2 style={{ fontSize: '1.2rem' }}>Products or services</h2>
              {items.map(i => (
                <div key={i.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <input className="input-base" aria-label="Description" placeholder="Description" value={i.desc} onChange={e => edit(i.id, 'desc', e.target.value)} />
                  <input className="input-base" style={{ width: 90 }} aria-label="Quantity" type="number" min="0" value={i.qty} onChange={e => edit(i.id, 'qty', e.target.value)} />
                  <input className="input-base" style={{ flex: 1 }} aria-label="Unit price" placeholder="Unit price" type="number" min="0" value={i.price} onChange={e => edit(i.id, 'price', e.target.value)} />
                  <button className="btn btn-outline" disabled={items.length === 1} onClick={() => setItems(l => l.filter(x => x.id !== i.id))}>Remove</button>
                </div>
              ))}
              <button className="btn btn-outline" onClick={() => setItems(l => [...l, blank()])}>Add item</button>
            </div>

            <div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                <button className="btn btn-primary" onClick={print}>Print or save as PDF</button>
                <button className="btn btn-outline" onClick={share}>Share summary</button>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <div ref={sheet}>
                  <div style={{ background: '#fff', color: '#111', padding: 24, borderTop: `8px solid ${f.color || '#C8102E'}`, fontSize: 13, overflowWrap: 'anywhere' }}>
                    {logo && <img src={logo} alt="Business logo" style={{ maxHeight: 70, maxWidth: 200 }} />}
                    <div style={{ fontSize: 22, fontWeight: 700 }}>{f.business || 'Your business'}</div>
                    <div style={pre}>{f.contact}</div>
                    <div style={{ fontSize: 18, color: f.color || '#C8102E', fontWeight: 700 }}>Invoice {f.number}</div>
                    <div style={pre}>{`Issued: ${f.issued}\nDue: ${f.due}`}</div>
                    <strong>Bill to: {f.client}</strong>
                    <div style={pre}>{f.clientContact}</div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead><tr><th style={left}>Description</th><th style={cell}>Qty</th><th style={cell}>Unit price</th><th style={cell}>Total</th></tr></thead>
                      <tbody>
                        {items.map(i => <tr key={i.id}><td style={left}>{i.desc}</td><td style={cell}>{i.qty}</td><td style={cell}>{money(lineCents({ qty: 1, price: i.price }))}</td><td style={cell}>{money(lineCents(i))}</td></tr>)}
                      </tbody>
                    </table>
                    <div style={{ textAlign: 'right', margin: '12px 0 20px' }}>
                      <div>Subtotal: {money(t.sub)}</div>
                      {vatOn && <div>VAT ({f.vatRate || 0}%): {money(t.vat)}</div>}
                      <div style={{ fontSize: 17, fontWeight: 700 }}>Total: {money(t.total)}</div>
                    </div>
                    {f.payment && <><strong>Payment instructions</strong><div style={pre}>{f.payment}</div></>}
                    {f.notes && <><strong>Notes and terms</strong><div style={pre}>{f.notes}</div></>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageWrapper>
  )
}
