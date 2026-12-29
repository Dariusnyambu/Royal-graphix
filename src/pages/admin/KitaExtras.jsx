import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'

export default function KitaExtras({ onImported }) {
  const [s, setS] = useState({ welcome: '', fallback: '' })
  const [busy, setBusy] = useState(false)
  useEffect(() => { (async () => { try { const { data } = await supabase.from('kita_settings').select('data').eq('id', 1).maybeSingle(); if (data) setS(data.data) } catch { /* defaults */ } })() }, [])
  const save = async () => {
    const { error } = await supabase.from('kita_settings').upsert([{ id: 1, data: s }])
    error ? toast.error(error.message) : toast.success('Kita settings saved')
  }
  const [url, setUrl] = useState('')
  const addDrafts = async text => {
    const parts = text.split(/\n\s*\n/).flatMap(p => p.trim().match(/[\s\S]{1,500}(\s|$)|[\s\S]{1,500}/g) || []).map(p => p.trim()).filter(p => p.length > 30).slice(0, 100)
    if (!parts.length) throw new Error('No readable text found')
    const { error } = await supabase.from('kita_knowledge').insert(parts.map(p => ({ question: p, answer: p, category: 'Company information' })))
    if (error) throw error
    toast.success(`${parts.length} drafts added. Review before publishing.`); onImported()
  }
  const importSite = async () => {
    setBusy(true)
    try {
      const { data, error } = await supabase.functions.invoke('site-tools', { body: { action: 'import', value: url.trim() } })
      if (error || data.error) throw new Error(data?.error || 'Import failed')
      await addDrafts(data.text)
    } catch (err) { toast.error(err.message) }
    setBusy(false)
  }
  const importFile = async e => {
    const file = e.target.files[0]; e.target.value = ''
    if (!file || file.size > 2e6) return file && toast.error('Use a file under 2 MB')
    setBusy(true)
    try {
      const text = /\.docx$/i.test(file.name)
        ? (await (await import('mammoth')).default.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value
        : await file.text()
      await addDrafts(text)
    } catch (err) { toast.error(err.message) }
    setBusy(false)
  }
  return <>
    <h2>Kita’s messages</h2>
    {[['welcome', 'Welcome message'], ['fallback', 'Reply when she does not know']].map(([k, l]) => <label key={k}>{l} (blank keeps the current one)<textarea className="input-base" rows={3} value={s[k]} onChange={e => setS({ ...s, [k]: e.target.value })} /></label>)}
    <button className="btn btn-outline" onClick={save}>Save messages</button>
    <label>Import a TXT or DOCX document as drafts<input type="file" accept=".txt,.docx" disabled={busy} onChange={importFile} /></label>
    <label>Import a web page (full https:// address)<input className="input-base" type="url" value={url} onChange={e => setUrl(e.target.value)} /></label>
    <button className="btn btn-outline" disabled={busy || !url} onClick={importSite}>Import page</button>
  </>
}
