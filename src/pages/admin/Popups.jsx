import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import PopupCard from '@/components/popup/PopupCard'

const TEXT = [['label', 'Small label'], ['heading', 'Heading'], ['description', 'Description'], ['cta', 'Button text'], ['url', 'Button or poster link (/tools or https://…)'], ['secondary', 'Second button (closes popup)'], ['alt', 'Image description'], ['pages', 'Selected pages, e.g. /about, /pricing'], ['exclude', 'Excluded pages']]
const SELECT = [['position', 'Position', { center: 'Centre', bottom: 'Bottom' }], ['animation', 'Animation', { fade: 'Fade', slide: 'Slide up', none: 'None' }], ['layout', 'Layout', { text: 'Text only', small: 'Text with small poster', lead: 'Image-led', poster: 'Poster only' }], ['fit', 'Image fit', { contain: 'Contain', cover: 'Cover' }], ['frequency', 'How often', { first: 'First visit only', session: 'Once per session', day: 'Every 24 hours', week: 'Every 7 days', always: 'Every visit' }], ['target', 'Show on', { all: 'All public pages', home: 'Home page', tools: 'Tools pages', selected: 'Selected pages' }], ['device', 'Devices', { '': 'All', mobile: 'Mobile only', desktop: 'Desktop only' }]]
const NEW = { name: '', active: false, priority: 0, start_at: null, end_at: null, data: { layout: 'text', frequency: 'week', delay: 3, target: 'all', url: '/tools' } }
const local = v => v ? new Date(Date.parse(v) - new Date(v).getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : ''

export default function Popups() {
  const [rows, setRows] = useState([])
  const [on, setOn] = useState(true)
  const [f, setF] = useState(null)
  const [def, setDef] = useState(NEW.data)
  const [mobile, setMobile] = useState(false)
  const load = async () => {
    try {
      const { data, error } = await supabase.from('popups').select('*').order('priority', { ascending: false })
      if (error) throw error
      setRows(data || [])
      const s = await supabase.from('popup_settings').select('*').eq('id', 1).maybeSingle()
      setOn(!!s.data?.enabled); setDef({ ...NEW.data, ...s.data?.defaults })
    } catch (e) { toast.error(`Could not load: ${e.message}`) }
  }
  useEffect(() => { load() }, [])
  const run = async q => {
    const { error } = await q
    if (error) { toast.error(error.message); return false }
    toast.success('Done'); load(); return true
  }
  const table = () => supabase.from('popups')
  const set = (k, v) => setF(p => ({ ...p, data: { ...p.data, [k]: v } }))
  const upload = async e => {
    const file = e.target.files[0]
    if (!file) return
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 2097152) return toast.error('Use a JPG, PNG or WebP under 2 MB')
    const path = `${crypto.randomUUID()}.${file.type.split('/')[1]}`
    const { error } = await supabase.storage.from('popups').upload(path, file)
    if (error) return toast.error(error.message)
    set('image', supabase.storage.from('popups').getPublicUrl(path).data.publicUrl)
  }
  const save = async () => {
    if (!f.name.trim()) return toast.error('Give the popup a name')
    if (await run(table().upsert([{ ...f, priority: Number(f.priority) || 0, updated_at: new Date().toISOString() }]))) setF(null)
  }

  return (
    <div className="rg-page">
      <h1>Popups and announcements</h1>
      <label className="rg-check"><input type="checkbox" checked={on} onChange={e => run(supabase.from('popup_settings').update({ enabled: e.target.checked }).eq('id', 1))} /> All popups enabled</label>
      <button className="btn btn-primary" onClick={() => setF({ ...NEW, data: def })}>Create popup</button>
      <div className="rg-row">
        <label>Default delay (seconds)<input className="input-base" type="number" min="0" value={def.delay} onChange={e => setDef({ ...def, delay: e.target.value })} /></label>
        <label>Default frequency<select className="input-base" value={def.frequency} onChange={e => setDef({ ...def, frequency: e.target.value })}>{['first', 'session', 'day', 'week', 'always'].map(x => <option key={x}>{x}</option>)}</select></label>
        <button className="btn btn-outline" onClick={() => run(supabase.from('popup_settings').update({ defaults: { delay: def.delay, frequency: def.frequency } }).eq('id', 1))}>Save defaults</button>
      </div>
      {f && <>
        <label>Internal name *<input className="input-base" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
        {TEXT.map(([k, l]) => <label key={k}>{l}<input className="input-base" value={f.data[k] || ''} onChange={e => set(k, e.target.value)} /></label>)}
        <div className="rg-row">
          {SELECT.map(([k, l, o]) => <label key={k}>{l}<select className="input-base" value={f.data[k] || Object.keys(o)[0]} onChange={e => set(k, e.target.value)}>{Object.entries(o).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>)}
          {[['width', 'Width (px)', 440], ['radius', 'Corner rounding', 18]].map(([k, l, d]) => <label key={k}>{l}<input className="input-base" type="number" min="0" value={f.data[k] ?? d} onChange={e => set(k, e.target.value)} /></label>)}
          <label>Delay (seconds)<input className="input-base" type="number" min="0" value={f.data.delay ?? 3} onChange={e => set('delay', e.target.value)} /></label>
          <label>Priority<input className="input-base" type="number" value={f.priority} onChange={e => setF({ ...f, priority: e.target.value })} /></label>
          {[['start_at', 'Starts'], ['end_at', 'Ends']].map(([k, l]) => <label key={k}>{l}<input className="input-base" type="datetime-local" value={local(f[k])} onChange={e => setF({ ...f, [k]: e.target.value ? new Date(e.target.value).toISOString() : null })} /></label>)}
          {[['bg', 'Background', '#ffffff'], ['text', 'Text', '#111111'], ['button', 'Button', '#C8102E']].map(([k, l, d]) => <label key={k}>{l} colour<input type="color" value={f.data[k] || d} onChange={e => set(k, e.target.value)} /></label>)}
        </div>
        <label>Poster<input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} /></label>
        {f.data.image && <button className="btn btn-outline" onClick={() => set('image', '')}>Remove image</button>}
        <label className="rg-check"><input type="checkbox" checked={f.active} onChange={e => setF({ ...f, active: e.target.checked })} /> Active</label>
        <h2>Preview</h2>
        <button className="btn btn-outline" onClick={() => setMobile(m => !m)}>{mobile ? 'Show desktop size' : 'Show mobile size'}</button>
        <div style={{ display: 'grid', justifyItems: 'center' }} onClickCapture={e => e.preventDefault()}><PopupCard p={f.data} mobile={mobile} onClose={() => {}} /></div>
        <div className="rg-row"><button className="btn btn-primary" onClick={save}>Save popup</button><button className="btn btn-outline" onClick={() => setF(null)}>Cancel</button></div>
      </>}
      {rows.map(r => (
        <div key={r.id} className="card" style={{ padding: '1rem', display: 'grid', gap: 8 }}>
          <strong>{r.name}</strong>
          <small>{r.active ? 'Active' : 'Inactive'}, {r.data.layout}, {r.data.frequency}, {local(r.start_at) || 'no start'} to {local(r.end_at) || 'no end'}, updated {new Date(r.updated_at).toLocaleDateString()}</small>
          <div className="rg-row">
            <button className="btn btn-outline" onClick={() => setF(r)}>Edit or preview</button>
            <button className="btn btn-outline" onClick={() => run(table().update({ active: !r.active }).eq('id', r.id))}>{r.active ? 'Deactivate' : 'Activate'}</button>
            <button className="btn btn-outline" onClick={() => { const { id, ...copy } = r; run(table().insert([{ ...copy, name: `${r.name} (copy)`, active: false }])) }}>Duplicate</button>
            <button className="btn btn-outline" onClick={() => window.confirm('Delete permanently?') && run(table().delete().eq('id', r.id))}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}
