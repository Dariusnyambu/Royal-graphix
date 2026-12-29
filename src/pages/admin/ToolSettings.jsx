import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { useTools } from '@/hooks/useTools'

export default function ToolSettings() {
  const [tools, setTools] = useTools()
  const [views, setViews] = useState({})
  useEffect(() => { (async () => { try { const { data } = await supabase.from('tool_views').select('*'); setViews(Object.fromEntries((data || []).map(v => [v.slug, v.views]))) } catch { /* optional */ } })() }, [])
  const edit = (slug, k, v) => setTools(l => l.map(t => t.slug === slug ? { ...t, [k]: v } : t))
  const save = async () => {
    const { error } = await supabase.from('tool_settings').upsert(tools.map(({ slug, ...data }) => ({ slug, data })))
    error ? toast.error(error.message) : toast.success('Tools saved')
  }
  return (
    <div className="rg-page">
      <h1>Business tools</h1>
      {tools.map(t => (
        <div key={t.slug} className="card" style={{ padding: '1rem', display: 'grid', gap: 8 }}>
          <strong>{t.name}</strong><small>{views[t.slug] || 0} page views</small>
          <label>Description<textarea className="input-base" rows={2} value={t.description} onChange={e => edit(t.slug, 'description', e.target.value)} /></label>
          <div className="rg-row">
            <label>Category<input className="input-base" value={t.category} onChange={e => edit(t.slug, 'category', e.target.value)} /></label>
            <label>Badge (New, Popular)<input className="input-base" value={t.badge} onChange={e => edit(t.slug, 'badge', e.target.value)} /></label>
            <label>Order<input className="input-base" type="number" value={t.sort} onChange={e => edit(t.slug, 'sort', Number(e.target.value))} /></label>
          </div>
          {[['enabled', 'Enabled'], ['featured', 'Featured']].map(([k, l]) => <label key={k} className="rg-check"><input type="checkbox" checked={t[k]} onChange={e => edit(t.slug, k, e.target.checked)} /> {l}</label>)}
        </div>
      ))}
      <button className="btn btn-primary" onClick={save}>Save changes</button>
    </div>
  )
}
