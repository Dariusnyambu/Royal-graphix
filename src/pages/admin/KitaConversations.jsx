import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'

const FILTERS = { All: () => true, Unanswered: m => m.source === 'unanswered', Incorrect: m => m.feedback === 'incorrect', Flagged: m => m.flagged }

export default function KitaConversations() {
  const [rows, setRows] = useState([])
  const [filter, setFilter] = useState('All')
  const [find, setFind] = useState('')
  const [fix, setFix] = useState({})

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase.from('kita_messages').select('*').order('id', { ascending: false }).limit(1000)
        if (error) throw error
        setRows(data || [])
      } catch (e) { toast.error(`Could not load: ${e.message}`) }
    })()
  }, [])

  const mark = async (id, patch) => {
    const { error } = await supabase.from('kita_messages').update(patch).eq('id', id)
    if (error) return toast.error(error.message)
    setRows(l => l.map(m => m.id === id ? { ...m, ...patch } : m))
  }
  const teach = async m => {
    const { error } = await supabase.from('kita_knowledge').insert([{ question: m.question, answer: (fix[m.id] ?? m.answer).trim() || m.answer, category: 'FAQs' }])
    error ? toast.error(error.message) : toast.success('Saved as a draft. Publish it in Kita Training.')
  }

  const match = rows.filter(m => FILTERS[filter](m) && `${m.question} ${m.answer}`.toLowerCase().includes(find.toLowerCase()))
  const chats = [...new Set(match.map(m => m.conversation_id))]

  return (
    <div className="rg-page">
      <h1 style={{ fontSize: '1.6rem' }}>Kita conversations</h1>
      <p>Latest {rows.length} questions: {new Set(rows.map(m => m.conversation_id)).size} conversations, {rows.filter(FILTERS.Unanswered).length} unanswered, {rows.filter(m => m.feedback === 'helpful').length} marked helpful, {rows.filter(FILTERS.Incorrect).length} incorrect.</p>
      <h2>Questions in the last 14 days</h2>
      {[...Array(14)].map((_, i) => { const day = new Date(Date.now() - (13 - i) * 864e5).toDateString(); const n = rows.filter(m => new Date(m.created_at).toDateString() === day).length; return <div key={day} style={{ display: 'flex', gap: 8, alignItems: 'center' }}><small style={{ width: 90 }}>{day.slice(4, 10)}</small><div style={{ height: 10, width: `${n / Math.max(1, rows.length) * 60}%`, background: '#C8102E' }} /><small>{n}</small></div> })}
      <h2>Most asked</h2>
      <ol>{Object.entries(rows.filter(m => m.source !== 'lead').reduce((o, m) => { const q = m.question.toLowerCase().trim(); o[q] = (o[q] || 0) + 1; return o }, {})).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([q, n]) => <li key={q}>{q} ({n})</li>)}</ol>
      <select className="input-base" aria-label="Filter" value={filter} onChange={e => setFilter(e.target.value)}>{Object.keys(FILTERS).map(k => <option key={k}>{k}</option>)}</select>
      <input className="input-base" placeholder="Search messages" value={find} onChange={e => setFind(e.target.value)} />
      {!chats.length && <p>No messages to show.</p>}
      {chats.map(c => {
        const msgs = rows.filter(m => m.conversation_id === c).reverse()
        return (
          <details key={c} className="card" style={{ padding: '1rem' }}>
            <summary>{new Date(msgs[0].created_at).toLocaleString()}: {msgs[0].question.slice(0, 70)} ({msgs.length})</summary>
            {msgs.map(m => (
              <div key={m.id} style={{ borderTop: '1px solid var(--border-med)', padding: '0.75rem 0', display: 'grid', gap: 6 }}>
                <strong>{m.question}</strong>
                <p style={{ whiteSpace: 'pre-wrap' }}>{m.answer}</p>
                <small>{[m.source, m.feedback, m.flagged && 'flagged'].filter(Boolean).join(', ')}</small>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button className="btn btn-outline" onClick={() => mark(m.id, { feedback: 'helpful' })}>Helpful</button>
                  <button className="btn btn-outline" onClick={() => mark(m.id, { feedback: 'incorrect' })}>Incorrect</button>
                  <button className="btn btn-outline" onClick={() => mark(m.id, { flagged: !m.flagged })}>{m.flagged ? 'Remove flag' : 'Flag'}</button>
                </div>
                <textarea className="input-base" rows={2} aria-label="Corrected answer" placeholder="Corrected answer (leave blank to keep Kita’s)" value={fix[m.id] ?? ''} onChange={e => setFix({ ...fix, [m.id]: e.target.value })} />
                <button className="btn btn-outline" onClick={() => teach(m)}>Save to knowledge base</button>
              </div>
            ))}
          </details>
        )
      })}
    </div>
  )
}
