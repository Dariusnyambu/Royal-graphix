import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { totals, lineCents } from '@/lib/invoice'
import { loadSettings, payText, DEFAULTS } from '@/lib/billingSettings'
import { printDoc, money } from '@/lib/brandedDoc'

const print = d => printDoc({ ...d.data, number: `RG-${{ quotation: 'QT', invoice: 'INV', receipt: 'RCT' }[d.kind]}-${String(d.seq).padStart(5, '0')}` })

export default function Billing() {
  const [projects, setProjects] = useState([])
  const [docs, setDocs] = useState([])
  const [pid, setPid] = useState('')
  const [kind, setKind] = useState('quotation')
  const [cfg, setCfg] = useState(DEFAULTS)
  const [f, setF] = useState({ method: 'M-Pesa', paidOn: '' })
  const [items, setItems] = useState([{ desc: '', qty: 1, unit: 'item', price: '' }])
  const [busy, setBusy] = useState(false)
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }))
  const edit = (n, k, v) => setItems(l => l.map((i, x) => x === n ? { ...i, [k]: v } : i))
  useEffect(() => { loadSettings().then(c => { setCfg(c); setF(p => ({ ...p, vat: c.vatOn, deposit: c.deposit, payTerms: c.paymentTerms, terms: c.terms })) }) }, [])

  useEffect(() => {
    (async () => {
      try {
        const a = await supabase.from('projects').select('*').order('created_at', { ascending: false })
        const b = await supabase.from('billing_documents').select('*').order('seq', { ascending: false })
        if (a.error || b.error) throw a.error || b.error
        setProjects(a.data || []); setDocs(b.data || [])
      } catch (e) { toast.error(`Could not load: ${e.message}`) }
    })()
  }, [])

  const project = projects.find(p => p.id === pid)
  const mine = pid ? docs.filter(d => d.project_id === pid) : docs.filter(d => !d.project_id)
  const paid = mine.filter(d => d.kind === 'receipt').reduce((s, d) => s + Number(d.total), 0)
  const source = mine.find(d => d.kind === 'invoice') || mine.find(d => d.kind === 'quotation') // newest first
  const due = Number(source?.total ?? project?.amount ?? 0)

  const choose = id => {
    setPid(id)
    const p = projects.find(x => x.id === id)
    setF(v => ({ ...v, client: p?.client_name || '', email: p?.client_email || '', phone: p?.client_phone || '', project: p?.title || '' }))
    setItems([{ desc: p?.title || '', qty: 1, unit: 'item', price: p?.amount ?? '' }])
  }

  const issue = async () => {
    const receipt = kind === 'receipt', quote = kind === 'quotation'
    const cents = Math.round(Number(f.amount) * 100)
    const t = totals(items, false, 0)
    const discount = Math.min(t.sub, Math.round(Math.max(0, Number(f.discount) || 0) * 100))
    const vat = f.vat ? Math.round((t.sub - discount) * Number(cfg.vatRate) / 100) : 0
    const total = (receipt ? cents : t.sub - discount + vat) / 100
    if (!f.client?.trim() || !(total > 0)) return toast.error('Enter the client name and an amount')
    if (receipt) {
      if (!project || !f.paidOn || !f.verified) return toast.error('Choose a project, enter the payment date and confirm you verified the money')
      if (f.ref && docs.some(d => d.kind === 'receipt' && d.data.ref === f.ref.trim())) return toast.error('A receipt already uses that reference')
    }
    const expiry = new Date(Date.now() + cfg.validityDays * 864e5)
    const date = d => d.toLocaleDateString('en-KE', { dateStyle: 'medium' })
    const balance = Math.max(0, due - paid - total)
    const type = !due ? 'Payment received' : balance === 0 ? (paid ? 'Final balance payment' : 'Full payment received') : paid ? 'Partial or milestone payment received' : 'Deposit received'
    const data = {
      title: { quotation: 'Quotation', invoice: 'Invoice', receipt: 'Receipt' }[kind],
      form: { f: { ...f, verified: false }, items },
      expires: quote ? expiry.toISOString() : null,
      date: date(new Date()), ref: f.ref?.trim(),
      client: [`${receipt ? 'Received from' : 'Client'}: ${f.client}`, f.company, f.address, f.email, f.phone,
        f.project && `Project: ${f.project}`, quote && `Valid until: ${date(expiry)}`, quote && f.preparedBy && `Prepared by: ${f.preparedBy}`,
        !quote && source && `Related ${source.kind}: ${source.seq}`],
      ...(receipt ? {
        rows: [[f.desc || f.project, money(total)]],
        totals: [['Status', type], ['Method', f.method], ['Reference', f.ref || 'None'], ['Payment date', f.paidOn.replace('T', ' ')],
          ['Total payable', money(due)], ['Previously paid', money(paid)], ['Received now', money(total)], ['Balance', money(balance)],
          ...(due ? [['Paid to date', `${Math.min(100, Math.round((paid + total) / due * 100))}%`]] : [])],
        sections: [['Notes', cfg.receiptNotes], ['Payment details', payText(cfg)]],
      } : {
        head: ['Item and description', 'Qty', 'Unit', 'Unit price', 'Total'],
        rows: items.filter(i => i.desc || i.price).map(i => [i.desc, i.qty, i.unit, money(Number(i.price) || 0), money(lineCents(i) / 100)]),
        totals: [['Subtotal', money(t.sub / 100)], ...(discount ? [['Discount', money(discount / 100)]] : []), ...(vat ? [[`VAT (${cfg.vatRate}%)`, money(vat / 100)]] : []), ['Total', money(total)],
          ...(quote ? [[`Deposit (${f.deposit}%)`, money(total * f.deposit / 100)]] : [['Already paid', money(paid)], ['Balance due', money(Math.max(0, total - paid))]])],
        sections: [['Project description', f.about], ['Deliverables', f.deliverables], ['Timeline and milestones', f.timeline], ['Payment terms', f.payTerms],
          ['Payment information', payText(cfg)], ['Terms and conditions', quote ? f.terms : ''],
          ['Client acceptance', quote ? '[  ] I accept this quotation.\n\nName: ______________________\n\nSignature: __________________   Date: ______________\n\nComments: ___________________' : '']],
      }),
    }
    setBusy(true)
    const { data: saved, error } = await supabase.from('billing_documents').insert([{ project_id: pid || null, kind, total, data }]).select()
    setBusy(false)
    if (error || !saved?.[0]) return toast.error(error?.message || 'Could not save')
    setDocs(d => [saved[0], ...d]); print(saved[0])
    if (receipt) setF(p => ({ ...p, amount: '', ref: '', verified: false }))
  }

  const share = async d => {
    const text = `Royal Graphix ${d.kind} ${d.seq}: ${money(d.total)}`
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast.success('Summary copied') } } catch { /* cancelled */ }
  }

  const field = (k, label, type) => (
    <label key={k}>{label}{type === 'area'
      ? <textarea className="input-base" rows={3} value={f[k] ?? ''} onChange={set(k)} />
      : <input className="input-base" type={type || 'text'} value={f[k] ?? ''} onChange={set(k)} />}</label>
  )

  return (
    <div className="rg-page">
      <h1>Quotations, invoices and receipts</h1>
      <div className="rg-row">
        <select className="input-base" aria-label="Document type" value={kind} onChange={e => setKind(e.target.value)}><option value="quotation">Quotation</option><option value="invoice">Invoice</option><option value="receipt">Receipt</option></select>
        <select className="input-base" aria-label="Project" value={pid} onChange={e => choose(e.target.value)}>
          <option value="">New client (no project)</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.client_name}: {p.title}</option>)}
        </select>
      </div>
      <h2>Client and project</h2>
      <div className="rg-row">{[['client', 'Client name *'], ['company', 'Organisation'], ['email', 'Email'], ['phone', 'Phone'], ['address', 'Address'], ['project', 'Project name']].map(([k, l]) => field(k, l))}</div>
      {kind === 'receipt' ? <>
        <h2>Verified payment</h2>
        {field('desc', 'Payment for')}
        <div className="rg-row">{field('amount', 'Amount (KES) *', 'number')}{field('paidOn', 'Paid on *', 'datetime-local')}{field('ref', 'M-PESA or bank code')}
          <label>Method<select className="input-base" value={f.method} onChange={set('method')}>{['M-Pesa', 'Bank transfer', 'Cash', 'Cheque'].map(m => <option key={m}>{m}</option>)}</select></label></div>
        <label className="rg-check"><input type="checkbox" checked={!!f.verified} onChange={e => setF({ ...f, verified: e.target.checked })} /> I have confirmed this money was received</label>
      </> : <>
        <h2>Line items</h2>
        {items.map((i, n) => (
          <div key={n} className="rg-row">
            <textarea className="input-base" aria-label="Item and description" placeholder="Item and description" value={i.desc} onChange={e => edit(n, 'desc', e.target.value)} />
            {[['qty', 'Qty'], ['unit', 'Unit'], ['price', 'Unit price']].map(([k, l]) => <input key={k} className="input-base" aria-label={l} placeholder={l} type={k === 'unit' ? 'text' : 'number'} min="0" value={i[k]} onChange={e => edit(n, k, e.target.value)} />)}
            <button className="btn btn-outline" disabled={items.length === 1} onClick={() => setItems(l => l.filter((_, x) => x !== n))}>Remove</button>
          </div>
        ))}
        <button className="btn btn-outline" onClick={() => setItems(l => [...l, { desc: '', qty: 1, unit: 'item', price: '' }])}>Add item</button>
        <div className="rg-row">{field('discount', 'Discount (KES)', 'number')}{kind === 'quotation' && field('deposit', 'Deposit (%)', 'number')}{kind === 'quotation' && field('preparedBy', 'Prepared by')}</div>
        <label className="rg-check"><input type="checkbox" checked={!!f.vat} onChange={e => setF({ ...f, vat: e.target.checked })} /> Add VAT ({cfg.vatRate}%)</label>
        {[['about', 'Project description'], ['deliverables', 'Deliverables'], ['timeline', 'Timeline and milestones'], ['payTerms', 'Payment terms and milestones'], ...(kind === 'quotation' ? [['terms', 'Terms and conditions']] : [])].map(([k, l]) => field(k, l, 'area'))}
      </>}
      <button className="btn btn-primary" disabled={busy} onClick={issue}>{busy ? 'Saving…' : `Create and preview ${kind}`}</button>
      <h2>Saved documents</h2>
      {!mine.length && <p>None yet.</p>}
      {mine.map(d => (
        <div key={d.id} className="rg-row">
          <button className="btn btn-outline" onClick={() => print(d)}>Print or download {d.kind} {d.seq}: {money(d.total)}</button>
          <button className="btn btn-outline" onClick={() => share(d)}>Share summary</button>
          {d.kind === 'quotation' && d.data.form && <button className="btn btn-outline" onClick={() => { setKind('quotation'); setF(d.data.form.f); setItems(d.data.form.items); window.scrollTo(0, 0); toast('Edit, then create a new revision') }}>Revise</button>}
          {d.kind === 'quotation' && (d.accepted_at ? <small>Accepted by {d.accepted_name}. {d.accept_comment}</small>
            : <button className="btn btn-outline" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/quote/${d.id}`).then(() => toast.success('Link copied'), () => toast.error('Copy failed'))}>Copy acceptance link</button>)}
        </div>
      ))}
    </div>
  )
}
