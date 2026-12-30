import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'

import KitaExtras from './KitaExtras'

const CATEGORIES = ['Company information', 'Website design and development', 'Mobile apps', 'Services and packages', 'Pricing', 'FAQs', 'Client onboarding', 'Technical support', 'Policies and terms', 'Contact information']
const EMPTY = { question: '', answer: '', category: 'FAQs', status: 'draft', enabled: true }

export default function KitaKnowledge() {
  const [rows, setRows] = useState([])
  const [log, setLog] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [find, setFind] = useState('')
  const [test, setTest] = useState('')
  const [result, setResult] = useState('')

  const load = async () => {
    try {
      const a = await supabase.from('kita_knowledge').select('*').order('updated_at', { ascending: false }).range(0, 999)
      const more = await supabase.from('kita_knowledge').select('*').order('updated_at', { ascending: false }).range(1000, 2999)
      const b = await supabase.from('kita_activity').select('*').order('id', { ascending: false }).limit(20)
      if (a.error || b.error) throw a.error || b.error
      setRows([...(a.data || []), ...(more.data || [])]); setLog(b.data || [])
    } catch (e) { toast.error(`Could not load: ${e.message}`) }
  }
  useEffect(() => { load() }, [])

  const write = async (query, done) => {
    const { error } = await query
    if (error) return toast.error(error.message)
    toast.success(done); load(); return true
  }
  const put = (row, done) => write(supabase.from('kita_knowledge').upsert([{ ...row, updated_at: new Date().toISOString() }]), done)
  const save = async () => {
    if (!form.question.trim() || !form.answer.trim()) return toast.error('Enter a question and an answer')
    if (await put(form, 'Saved')) setForm(EMPTY)
  }
  const tryIt = async () => {
    const { data, error } = await supabase.rpc('kita_search', { q: test, drafts: true })
    setResult(error ? error.message : data?.[0] ? `${data[0].answer} (${data[0].status})` : 'No knowledge match. Kita would use her built-in replies.')
  }
  const set = k => e => setForm({ ...form, [k]: e.target.value })
  const shown = rows.filter(r => `${r.question} ${r.answer} ${r.category}`.toLowerCase().includes(find.toLowerCase()))

  return (
    <div className="rg-page">
      <h1 style={{ fontSize: '1.6rem' }}>Kita knowledge base</h1>
      <KitaExtras onImported={load} />
      <h2>Questions and answers</h2>
      <label>Question<input className="input-base" value={form.question} onChange={set('question')} /></label>
      <label>Answer<textarea className="input-base" rows={4} value={form.answer} onChange={set('answer')} /></label>
      <select className="input-base" aria-label="Category" value={form.category} onChange={set('category')}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
      <select className="input-base" aria-label="Status" value={form.status} onChange={set('status')}><option value="draft">Draft (hidden from visitors)</option><option value="published">Published</option></select>
      <button className="btn btn-primary" onClick={save}>{form.id ? 'Save changes' : 'Add entry'}</button>
      {form.id && <button className="btn btn-outline" onClick={() => setForm(EMPTY)}>Cancel editing</button>}

      <h2 style={{ fontSize: '1.2rem' }}>Test a question, including drafts</h2>
      <input className="input-base" aria-label="Test question" value={test} onChange={e => setTest(e.target.value)} />
      <button className="btn btn-outline" onClick={tryIt}>Test</button>
      {result && <p style={{ whiteSpace: 'pre-wrap' }}>{result}</p>}

      <input className="input-base" placeholder="Search entries" value={find} onChange={e => setFind(e.target.value)} />
      {shown.length > 50 && <p>Showing 50 of {shown.length}. Search to narrow the list.</p>}
      {shown.slice(0, 50).map(r => (
        <div key={r.id} className="card" style={{ padding: '1rem' }}>
          <strong>{r.question}</strong>
          <p>{r.category}, {r.status}{r.enabled ? '' : ', disabled'}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={() => setForm(r)}>Edit</button>
            <button className="btn btn-outline" onClick={() => put({ ...r, enabled: !r.enabled }, 'Updated')}>{r.enabled ? 'Disable' : 'Enable'}</button>
            <button className="btn btn-outline" onClick={() => window.confirm('Delete this entry?') && write(supabase.from('kita_knowledge').delete().eq('id', r.id), 'Deleted')}>Delete</button>
          </div>
        </div>
      ))}

      <h2 style={{ fontSize: '1.2rem' }}>Recent changes</h2>
      {log.map(l => (
        <div key={l.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ flex: 1 }}>{new Date(l.created_at).toLocaleString()}: {l.admin} {l.action === 'insert' ? 'added' : l.action === 'update' ? 'changed' : 'deleted'} “{l.snapshot.question}”</span>
          {l.action !== 'insert' && <button className="btn btn-outline" onClick={() => put(l.snapshot, 'Previous version restored')}>Restore</button>}
        </div>
      ))}
    </div>
  )
}
