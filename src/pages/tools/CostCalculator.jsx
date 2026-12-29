import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'
import { supabase } from '@/lib/supabase'
import { printDoc } from '@/lib/brandedDoc'
import { loadSettings, payText } from '@/lib/billingSettings'
import { useContacts } from '@/hooks/useContacts'

const kes = n => `KES ${n.toLocaleString('en-KE')}`

export default function CostCalculator() {
  const [rows, setRows] = useState(null)
  const [type, setType] = useState('')
  const [pages, setPages] = useState(1)
  const [picked, setPicked] = useState([])
  const [f, setF] = useState({ name: '', email: '', phone: '', notes: '' })
  const [busy, setBusy] = useState(false)
  const { submitContact } = useContacts()

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase.from('calculator_prices').select('*').eq('active', true).order('sort')
        if (error) throw error
        setRows(data || [])
      } catch { setRows([]) }
    })()
  }, [])

  const of = k => (rows || []).filter(r => r.kind === k)
  const chosen = of('type').find(r => r.id === type)
  const n = Math.min(500, Math.max(1, Math.floor(Number(pages)) || 1))
  const per = of('page')[0]
  const lines = chosen ? [
    [chosen.label, chosen.price],
    [`Pages × ${n}`, per?.price == null ? null : per.price * n],
    ...of('feature').filter(r => picked.includes(r.id)).map(r => [r.label, r.price]),
  ].map(([label, p]) => [label, p == null ? null : Number(p)]) : []
  const total = lines.reduce((s, [, p]) => s + (p || 0), 0)
  const open = lines.some(([, p]) => p == null)
  const totalText = total === 0 && open ? 'To be quoted' : kes(total) + (open ? ' plus items to be quoted' : '')
  const summary = lines.map(([l, p]) => `${l}: ${p == null ? 'to be quoted' : kes(p)}`).join('\n') + `\nEstimated total: ${totalText}`
  const disclaimer = 'This is an estimate, not a final quotation.'

  const print = async () => {
    const s = await loadSettings()
    const date = new Date().toLocaleDateString('en-KE', { dateStyle: 'medium' })
    printDoc({
      title: 'Quotation estimate', number: `RG-Q-${Date.now().toString().slice(-8)}`, date,
      client: [f.name && `Prepared for: ${f.name}`, f.email, f.phone],
      rows: lines.map(([l, p]) => [l, p == null ? 'To be quoted' : kes(p)]),
      totals: [['Estimated total', totalText]],
      sections: [['Payment information (pay only after confirming your final quotation)', payText(s)]],
      notes: [f.notes, disclaimer].filter(Boolean).join('\n\n'),
    })
  }

  const send = async () => {
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) return toast.error('Enter your name and a valid email')
    setBusy(true)
    const res = await submitContact({ name: f.name, email: f.email, phone: f.phone, project_type: chosen.label, message: `Quotation request\n${summary}\n\n${f.notes}` })
    setBusy(false)
    if (res.error) toast.error('Could not send. Please use the contact page.')
    else toast.success('Request sent')
  }

  return (
    <PageWrapper>
      <SEO path="/tools/cost-calculator" title="Website Cost Calculator" description="Estimate the cost of your website with Royal Graphix." />
      <section style={{ padding: '3rem 1.25rem' }}>
        <div className="rg-page">
          <h1 style={{ fontSize: '2rem' }}>Website Cost Calculator</h1>
          {rows === null ? <p>Loading prices…</p> : !of('type').length ? <p>The calculator is unavailable right now. Please use the contact page for a quote.</p> : <>
            <label>Website type
              <select className="input-base" value={type} onChange={e => setType(e.target.value)}>
                <option value="">Choose one</option>
                {of('type').map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </label>
            <label>Number of pages<input className="input-base" type="number" min="1" max="500" value={pages} onChange={e => setPages(e.target.value)} /></label>
            <fieldset style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', border: 0, padding: 0 }}>
              <legend>Features</legend>
              {of('feature').map(r => (
                <label key={r.id}><input type="checkbox" checked={picked.includes(r.id)} onChange={() => setPicked(p => p.includes(r.id) ? p.filter(x => x !== r.id) : [...p, r.id])} /> {r.label}</label>
              ))}
            </fieldset>
            {chosen && <>
              <div className="card" style={{ padding: '1.5rem', borderTop: '4px solid #C8102E' }}>
                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{summary}</pre>
                <p style={{ margin: '0.75rem 0' }}>{disclaimer}</p>
                <button className="btn btn-outline" onClick={print}>Download quotation (PDF)</button>
              </div>
              <h2 style={{ fontSize: '1.3rem' }}>Request an official quotation</h2>
              {[['name', 'Your name'], ['email', 'Email'], ['phone', 'Phone (optional)']].map(([k, l]) => (
                <label key={k}>{l}<input className="input-base" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>
              ))}
              <label>Anything else about your project<textarea className="input-base" rows={3} value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} /></label>
              <button className="btn btn-primary" disabled={busy} onClick={send}>{busy ? 'Sending…' : 'Send request'}</button>
            </>}
          </>}
        </div>
      </section>
    </PageWrapper>
  )
}
