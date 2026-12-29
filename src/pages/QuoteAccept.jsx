import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'
import { supabase } from '@/lib/supabase'
import { printDoc } from '@/lib/brandedDoc'

export default function QuoteAccept() {
  const { id } = useParams()
  const [q, setQ] = useState(undefined)
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [agree, setAgree] = useState(false)
  const load = async () => {
    try { setQ((await supabase.rpc('get_quote', { q: id })).data || null) } catch { setQ(null) }
  }
  useEffect(() => { load() }, [id])
  const accept = async () => {
    if (!agree || name.trim().length < 2) return toast.error('Enter your name and tick the box')
    const { data, error } = await supabase.rpc('accept_quote', { q: id, who: name, note })
    if (error || !data) return toast.error('Could not accept. The quotation may have expired.')
    toast.success('Quotation accepted'); load()
  }
  const d = q?.data
  const number = q && `RG-QT-${String(q.seq).padStart(5, '0')}`
  return (
    <PageWrapper>
      <SEO title="Your quotation" description="Review and accept your Royal Graphix quotation." />
      <section style={{ padding: '3rem 1.25rem' }}>
        <div className="rg-page">
          {q === undefined ? <p>Loading…</p> : !q ? <p>This quotation link is not valid.</p> : <>
            <h1>Quotation {number}</h1>
            <p style={{ whiteSpace: 'pre-wrap' }}>{d.client.filter(Boolean).join('\n')}</p>
            {d.rows.map((r, i) => <div key={i} className="rg-row"><span style={{ whiteSpace: 'pre-wrap' }}>{r[0]}</span><span>{r[1]} {r[2]} × {r[3]}</span><b>{r[4]}</b></div>)}
            {d.totals.map(([l, v]) => <p key={l}>{l}: <b>{v}</b></p>)}
            {d.sections.filter(s => s[1] && s[0] !== 'Client acceptance').map(([h, t]) => <div key={h}><h2>{h}</h2><p style={{ whiteSpace: 'pre-wrap' }}>{t}</p></div>)}
            <button className="btn btn-outline" onClick={() => printDoc({ ...d, number })}>Download PDF</button>
            {q.accepted_at ? <p><b>Accepted by {q.accepted_name} on {new Date(q.accepted_at).toLocaleDateString('en-KE')}.</b></p> : <>
              <label>Your full name<input className="input-base" value={name} onChange={e => setName(e.target.value)} /></label>
              <label>Comments (optional)<textarea className="input-base" rows={3} value={note} onChange={e => setNote(e.target.value)} /></label>
              <label className="rg-check"><input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} /> I accept this quotation and its terms</label>
              <button className="btn btn-primary" onClick={accept}>Accept quotation</button>
            </>}
          </>}
        </div>
      </section>
    </PageWrapper>
  )
}
