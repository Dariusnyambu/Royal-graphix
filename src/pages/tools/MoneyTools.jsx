import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'
import { loan } from '@/lib/loan'

const kes = n => `KES ${n.toLocaleString('en-KE', { maximumFractionDigits: 2 })}`
const Page = ({ path, title, text, children }) => (
  <PageWrapper>
    <SEO path={path} title={title} description={text} />
    <section style={{ padding: '3rem 1.25rem' }}><div className="rg-page"><h1>{title}</h1><p>{text}</p>{children}</div></section>
  </PageWrapper>
)
const Field = ({ label, value, onChange, type = 'number' }) => <label>{label}<input className="input-base" type={type} min="0" value={value} onChange={e => onChange(e.target.value)} /></label>

export function VatCalculator() {
  const [amount, setAmount] = useState('')
  const [rate, setRate] = useState(16)
  const [inclusive, setInclusive] = useState(false)
  const [sales, setSales] = useState('')
  const [taxRate, setTaxRate] = useState('')
  const a = Math.max(0, Number(amount) || 0), r = Math.max(0, Number(rate) || 0) / 100
  const net = inclusive ? a / (1 + r) : a
  return (
    <Page path="/tools/vat" title="Kenya VAT and Tax Calculator" text="Add VAT to a price, or work it out from a VAT-inclusive total.">
      <div className="rg-row"><Field label="Amount (KES)" value={amount} onChange={setAmount} /><Field label="VAT rate (%)" value={rate} onChange={setRate} /></div>
      <label>The amount<select className="input-base" value={inclusive ? 'in' : 'ex'} onChange={e => setInclusive(e.target.value === 'in')}><option value="ex">excludes VAT</option><option value="in">includes VAT</option></select></label>
      <div className="card" style={{ padding: '1rem' }}><p>Before VAT: <b>{kes(net)}</b></p><p>VAT: <b>{kes(net * r)}</b></p><p>Including VAT: <b>{kes(net * (1 + r))}</b></p></div>
      <h2>Simple tax estimate</h2>
      <div className="rg-row"><Field label="Taxable amount (KES)" value={sales} onChange={setSales} /><Field label="Tax rate that applies to you (%)" value={taxRate} onChange={setTaxRate} /></div>
      <p>Estimated tax: <b>{kes((Number(sales) || 0) * (Number(taxRate) || 0) / 100)}</b></p>
      <p>Estimates only, not a tax filing. They ignore exemptions, thresholds and reliefs. Check current rates and requirements with KRA.</p>
    </Page>
  )
}

export function LoanCalculator() {
  const [f, setF] = useState({ amount: 100000, rate: 12, months: 12, method: 'reducing' })
  const [saved, setSaved] = useState([])
  const set = k => v => setF(p => ({ ...p, [k]: v }))
  const x = loan(f.amount, f.rate, f.months, f.method)
  const label = `${kes(Number(f.amount) || 0)}, ${f.rate}% a year, ${x.rows.length} months, ${f.method === 'flat' ? 'flat rate' : 'reducing balance'}`
  return (
    <Page path="/tools/loan" title="Loan and Business Finance Calculator" text="Estimate repayments and compare loan offers. Lender fees and insurance are not included.">
      <div className="rg-row"><Field label="Loan amount (KES)" value={f.amount} onChange={set('amount')} /><Field label="Interest per year (%)" value={f.rate} onChange={set('rate')} /><Field label="Months" value={f.months} onChange={set('months')} />
        <label>Interest method<select className="input-base" value={f.method} onChange={e => set('method')(e.target.value)}><option value="reducing">Reducing balance</option><option value="flat">Flat rate</option></select></label></div>
      <div className="card" style={{ padding: '1rem' }}><p>Monthly repayment: <b>{kes(x.pay)}</b></p><p>Total interest: <b>{kes(x.interest)}</b></p><p>Total repayment: <b>{kes(x.total)}</b></p></div>
      <button className="btn btn-outline" onClick={() => setSaved(s => [...s, { label, pay: x.pay, total: x.total }])}>Add to comparison</button>
      {saved.map((s, i) => <p key={i}>{s.label}: <b>{kes(s.pay)}</b> a month, {kes(s.total)} in total</p>)}
      <details><summary>Repayment schedule</summary><div style={{ overflowX: 'auto' }}><table style={{ width: '100%', textAlign: 'right' }}><thead><tr><th>Month</th><th>Principal</th><th>Interest</th><th>Balance</th></tr></thead>
        <tbody>{x.rows.map(r => <tr key={r.month}><td>{r.month}</td><td>{kes(r.principal)}</td><td>{kes(r.interest)}</td><td>{kes(r.balance)}</td></tr>)}</tbody></table></div></details>
    </Page>
  )
}

const KEY = 'rg-cashflow'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)

export function CashFlow() {
  const [rows, setRows] = useState(read)
  const [f, setF] = useState({ type: 'income', date: today(), category: '', desc: '', amount: '' })
  const [month, setMonth] = useState('')
  const [cat, setCat] = useState('')
  const set = k => v => setF(p => ({ ...p, [k]: v }))
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(rows)) } catch { toast.error('This browser could not save your records') } }, [rows])

  const add = () => {
    if (!(Number(f.amount) > 0) || !f.date) return toast.error('Enter a date and an amount')
    setRows(r => [{ ...f, id: crypto.randomUUID(), amount: Number(f.amount), category: f.category.trim() || 'General' }, ...r])
    setF(p => ({ ...p, desc: '', amount: '' }))
  }
  const shown = rows.filter(r => r.date.startsWith(month) && (!cat || r.category === cat)).sort((a, b) => b.date.localeCompare(a.date))
  const sum = (list, type) => list.filter(r => r.type === type).reduce((s, r) => s + r.amount, 0)
  const months = [...new Set(shown.map(r => r.date.slice(0, 7)))]
  const top = Math.max(1, ...months.flatMap(m => ['income', 'expense'].map(t => sum(shown.filter(r => r.date.startsWith(m)), t))))
  const csv = () => {
    const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const text = [['Date', 'Type', 'Category', 'Description', 'Amount'], ...shown.map(r => [r.date, r.type, r.category, r.desc, r.amount])].map(l => l.map(cell).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = 'cash-flow.csv'; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <Page path="/tools/cash-flow" title="Cash Flow and Expense Tracker" text="Records stay in this browser only. Clearing browser data deletes them, so export a copy regularly. No bank connection.">
      <div className="rg-row"><label>Type<select className="input-base" value={f.type} onChange={e => set('type')(e.target.value)}><option value="income">Income</option><option value="expense">Expense</option></select></label>
        <Field label="Date" type="date" value={f.date} onChange={set('date')} /><Field label="Category" type="text" value={f.category} onChange={set('category')} /><Field label="Description" type="text" value={f.desc} onChange={set('desc')} /><Field label="Amount (KES)" value={f.amount} onChange={set('amount')} /></div>
      <button className="btn btn-primary" onClick={add}>Add record</button>
      <div className="rg-row"><Field label="Filter by month" type="month" value={month} onChange={setMonth} />
        <label>Category filter<select className="input-base" value={cat} onChange={e => setCat(e.target.value)}><option value="">All</option>{[...new Set(rows.map(r => r.category))].map(c => <option key={c}>{c}</option>)}</select></label></div>
      <div className="card" style={{ padding: '1rem' }}><p>Income: <b>{kes(sum(shown, 'income'))}</b></p><p>Expenses: <b>{kes(sum(shown, 'expense'))}</b></p><p>Net cash flow: <b>{kes(sum(shown, 'income') - sum(shown, 'expense'))}</b></p></div>
      {months.map(m => <div key={m}><b>{m}</b>{[['income', '#111'], ['expense', '#C8102E']].map(([t, color]) => { const v = sum(shown.filter(r => r.date.startsWith(m)), t); return <div key={t}><small>{t}: {kes(v)}</small><div style={{ height: 10, width: `${v / top * 100}%`, background: color, borderRadius: 5 }} /></div> })}</div>)}
      {!shown.length && <p>No records yet.</p>}
      {shown.map(r => <div key={r.id} className="rg-row"><span>{r.date}, {r.category}<br />{r.desc}</span><b>{r.type === 'expense' ? '− ' : '+ '}{kes(r.amount)}</b><button className="btn btn-outline" onClick={() => window.confirm('Delete this record?') && setRows(l => l.filter(x => x.id !== r.id))}>Delete</button></div>)}
      <button className="btn btn-outline" disabled={!shown.length} onClick={csv}>Export CSV</button>
    </Page>
  )
}
