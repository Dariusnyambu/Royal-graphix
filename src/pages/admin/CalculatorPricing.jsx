import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'

export default function CalculatorPricing() {
  const [rows, setRows] = useState([])
  const [status, setStatus] = useState('Loading…')
  const [label, setLabel] = useState('')

  const load = async () => {
    try {
      const { data, error } = await supabase.from('calculator_prices').select('*').order('sort')
      if (error) throw error
      setRows(data || [])
      setStatus(data?.length ? '' : 'No items. Run migration 008 in Supabase.')
    } catch (e) { setStatus(`Could not load prices: ${e.message}`) }
  }
  useEffect(() => { load() }, [])

  const edit = (id, patch) => setRows(l => l.map(r => r.id === id ? { ...r, ...patch } : r))
  const save = async () => {
    const data = rows.map(({ sort, ...r }) => ({ ...r, price: r.price === '' || r.price == null ? null : Number(r.price) }))
    const { error } = await supabase.from('calculator_prices').upsert(data)
    error ? toast.error(error.message) : toast.success('Prices saved')
  }
  const add = async () => {
    if (!label.trim()) return
    const { error } = await supabase.from('calculator_prices').insert([{ kind: 'feature', label: label.trim() }])
    if (error) return toast.error(error.message)
    setLabel('')
    const { data } = await supabase.from('calculator_prices').select('*').order('sort')
    setRows(l => [...l, ...(data || []).filter(d => !l.some(r => r.id === d.id))])
  }

  return (
    <div className="rg-page">
      <h1 style={{ fontSize: '1.6rem' }}>Cost calculator pricing</h1>
      <p>Prices are in KES. A blank price shows as “to be quoted”. Untick an item to hide it.</p>
      {status && <p>{status}</p>}
      {[['type', 'Website types'], ['page', 'Pages'], ['feature', 'Features']].map(([kind, title]) => (
        <div key={kind} style={{ display: 'grid', gap: 6 }}>
          <h2 style={{ fontSize: '1.1rem' }}>{title}</h2>
          {rows.filter(r => r.kind === kind).map(r => (
            <div key={r.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" aria-label={`Show ${r.label}`} checked={r.active} onChange={e => edit(r.id, { active: e.target.checked })} />
              <span style={{ flex: 1 }}>{r.label}</span>
              <input className="input-base" style={{ width: 150 }} type="number" min="0" aria-label={`Price for ${r.label}`} value={r.price ?? ''} onChange={e => edit(r.id, { price: e.target.value })} />
            </div>
          ))}
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="input-base" placeholder="New feature name" value={label} onChange={e => setLabel(e.target.value)} />
        <button className="btn btn-outline" onClick={add}>Add feature</button>
      </div>
      <button className="btn btn-primary" disabled={!rows.length} onClick={save}>Save prices</button>
    </div>
  )
}
