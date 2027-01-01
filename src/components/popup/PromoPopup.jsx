import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import PopupCard from './PopupCard'

const WAIT = { day: 864e5, week: 6048e5 }
const list = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean)

function allowed(p, path) {
  const d = p.data
  if (list(d.exclude).includes(path)) return false
  if (d.target === 'home' && path !== '/') return false
  if (d.target === 'tools' && !path.startsWith('/tools')) return false
  if (d.target === 'selected' && !list(d.pages).includes(path)) return false
  if (d.device && d.device !== (window.innerWidth < 768 ? 'mobile' : 'desktop')) return false
  try {
    const key = `rg-popup-${p.id}`
    if (sessionStorage.getItem(key) && d.frequency !== 'always') return false
    const last = Number(localStorage.getItem(key))
    if (last && (d.frequency === 'first' || Date.now() - last < (WAIT[d.frequency] || 0))) return false
  } catch { /* storage blocked: show once per load */ }
  return true
}

export default function PromoPopup() {
  const { pathname } = useLocation()
  const [popups, setPopups] = useState([])
  const [open, setOpen] = useState(null)
  const [done, setDone] = useState(false)
  const hidden = /^\/(admin|login|auth|reset|quote|view)/.test(pathname)

  useEffect(() => {
    (async () => {
      try {
        const s = await supabase.from('popup_settings').select('enabled').eq('id', 1).maybeSingle()
        if (!s.data?.enabled) return
        const { data } = await supabase.from('popups').select('*').eq('active', true).order('priority', { ascending: false })
        const now = Date.now()
        setPopups((data || []).filter(p => (!p.start_at || Date.parse(p.start_at) <= now) && (!p.end_at || Date.parse(p.end_at) > now)))
      } catch { /* no popup if settings cannot load */ }
    })()
  }, [])

  useEffect(() => {
    if (done || hidden || open) return
    const p = popups.find(x => allowed(x, pathname))
    if (!p) return
    const t = setTimeout(() => setOpen(p), Math.max(0, Number(p.data.delay ?? 3)) * 1000)
    return () => clearTimeout(t)
  }, [popups, pathname, done, hidden, open])

  const close = () => {
    try { const k = `rg-popup-${open.id}`; localStorage.setItem(k, Date.now()); sessionStorage.setItem(k, '1') } catch { /* ignore */ }
    setOpen(null); setDone(true)
  }
  useEffect(() => {
    if (!open) return
    const esc = e => e.key === 'Escape' && close()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  useEffect(() => {
    document.body.toggleAttribute('data-promo', !!open && !hidden)
  }, [open, hidden])

  if (!open || hidden) return null
  return (
    <div onClick={e => e.target === e.currentTarget && close()} style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,.55)', display: 'grid', justifyItems: 'center', alignItems: open.data.position === 'bottom' ? 'end' : 'center', padding: 16 }}>
      <PopupCard p={open.data} onClose={close} />
    </div>
  )
}
