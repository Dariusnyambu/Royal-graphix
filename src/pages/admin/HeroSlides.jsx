import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { DEFAULT_SLIDES } from '@/components/sections/HomeSlider'

const FIELDS = [['tag', 'Small label'], ['headline', 'Headline *'], ['body', 'Description'], ['price', 'Price text'], ['cta', 'Main button'], ['cta_link', 'Main button link'], ['secondary', 'Second button'], ['secondary_link', 'Second button link'], ['image', 'Image URL *'], ['sort', 'Order']]
const EMPTY = { headline: '', image: '', cta: 'Start a Project', cta_link: '/contact', secondary: 'View Portfolio', secondary_link: '/portfolio', sort: 0, published: false, accent: false }

export default function HeroSlides() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(null)
  const load = async () => {
    try {
      const { data, error } = await supabase.from('hero_slides').select('*').order('sort')
      if (error) throw error
      setRows(data || [])
    } catch (e) { toast.error(`Could not load: ${e.message}`) }
  }
  useEffect(() => { load() }, [])
  const run = async q => {
    const { error } = await q
    if (error) { toast.error(error.message); return false }
    toast.success('Done'); load(); return true
  }
  const table = () => supabase.from('hero_slides')
  const importCurrent = () => run(table().insert(DEFAULT_SLIDES.map((s, i) => ({
    tag: s.tag, headline: s.headline, body: s.body, price: s.price, image: s.image, cta: s.cta, cta_link: s.ctaLink,
    secondary: s.secondary, secondary_link: s.secondaryLink, accent: !!s.accent, published: true, sort: i + 1,
  }))))
  const save = async () => {
    if (!form.headline.trim() || !form.image.trim()) return toast.error('Add a headline and an image URL')
    if (await run(table().upsert([{ ...form, sort: Number(form.sort) || 0 }]))) setForm(null)
  }

  return (
    <div className="rg-page">
      <h1>Hero slides</h1>
      <p>The home page shows published slides. If none are published, the original slides appear.</p>
      {!rows.length && <button className="btn btn-outline" onClick={importCurrent}>Load the current slides for editing</button>}
      <button className="btn btn-primary" onClick={() => setForm(EMPTY)}>Add a slide</button>
      {form && <>
        {FIELDS.map(([k, l]) => (
          <label key={k}>{l}{k === 'body' || k === 'headline'
            ? <textarea className="input-base" rows={2} value={form[k] ?? ''} onChange={e => setForm({ ...form, [k]: e.target.value })} />
            : <input className="input-base" value={form[k] ?? ''} onChange={e => setForm({ ...form, [k]: e.target.value })} />}</label>
        ))}
        <label className="rg-check"><input type="checkbox" checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })} /> Published</label>
        <div className="rg-row"><button className="btn btn-primary" onClick={save}>Save slide</button><button className="btn btn-outline" onClick={() => setForm(null)}>Cancel</button></div>
      </>}
      {rows.map(r => (
        <div key={r.id} className="card" style={{ padding: '1rem', display: 'grid', gap: 8 }}>
          <img src={r.image} alt="" style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 8 }} />
          <strong>{r.headline}</strong>
          <small>{r.published ? 'Published' : 'Hidden'}</small>
          <div className="rg-row">
            <button className="btn btn-outline" onClick={() => setForm(r)}>Edit</button>
            <button className="btn btn-outline" onClick={() => run(table().update({ published: !r.published }).eq('id', r.id))}>{r.published ? 'Hide' : 'Publish'}</button>
            <button className="btn btn-outline" onClick={() => window.confirm('Delete this slide?') && run(table().delete().eq('id', r.id))}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}
