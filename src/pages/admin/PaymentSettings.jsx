import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { loadSettings } from '@/lib/billingSettings'

const FIELDS = [['payName', 'Account name'], ['paybill', 'M-PESA Paybill'], ['account', 'Account number'], ['otherMethods', 'Other payment methods', 'area'], ['instructions', 'Payment instructions', 'area'], ['deposit', 'Deposit (%)', 'number'], ['paymentTerms', 'Default payment terms', 'area'], ['validityDays', 'Quotation validity (days)', 'number'], ['vatRate', 'VAT rate (%)', 'number'], ['receiptNotes', 'Receipt notes', 'area'], ['terms', 'Quotation conditions', 'area']]

export default function PaymentSettings() {
  const [s, setS] = useState(null)
  useEffect(() => { loadSettings().then(setS) }, [])
  if (!s) return <p>Loading settings…</p>
  const save = async () => {
    const { error } = await supabase.from('billing_settings').upsert([{ id: 1, data: s }])
    error ? toast.error(error.message) : toast.success('Settings saved')
  }
  return (
    <div className="rg-page">
      <h1>Payment and billing settings</h1>
      <p>Changes apply to new documents only. Saved documents keep the details they were issued with.</p>
      {FIELDS.map(([k, label, type]) => (
        <label key={k}>{label}
          {type === 'area' ? <textarea className="input-base" rows={k === 'terms' ? 12 : 3} value={s[k]} onChange={e => setS({ ...s, [k]: e.target.value })} />
            : <input className="input-base" type={type || 'text'} value={s[k]} onChange={e => setS({ ...s, [k]: e.target.value })} />}
        </label>
      ))}
      <label className="rg-check"><input type="checkbox" checked={s.vatOn} onChange={e => setS({ ...s, vatOn: e.target.checked })} /> Add VAT by default</label>
      <button className="btn btn-primary" onClick={save}>Save settings</button>
    </div>
  )
}
