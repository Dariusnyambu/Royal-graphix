import { Link } from 'react-router-dom'
import { X } from 'lucide-react'

export default function PopupCard({ p, onClose, mobile }) {
  const safe = /^(\/(?!\/)|https:\/\/)/.test(p.url || '') ? p.url : ''
  const Action = ({ children, ...rest }) => safe.startsWith('/')
    ? <Link to={safe} onClick={onClose} {...rest}>{children}</Link>
    : <a href={safe || undefined} target="_blank" rel="noreferrer" onClick={onClose} {...rest}>{children}</a>
  const poster = p.layout === 'poster'
  const img = p.layout !== 'text' && p.image && (
    <img src={p.image} alt={p.alt || ''} style={{ width: p.layout === 'small' ? '55%' : '100%', maxHeight: poster ? '70vh' : p.layout === 'small' ? 160 : 280, objectFit: p.fit || 'contain', margin: '0 auto', display: 'block' }} />
  )
  return (
    <div role="dialog" aria-modal="true" aria-label={p.heading || p.alt || 'Announcement'} style={{ position: 'relative', width: mobile ? 320 : `min(${Number(p.width) || 440}px, 100%)`, animation: p.animation === 'none' ? 'none' : `rg-${p.animation || 'fade'} .3s ease`, maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', background: p.bg || '#fff', color: p.text || '#111', borderRadius: Number(p.radius ?? 18), borderTop: '5px solid #C8102E', boxShadow: '0 24px 60px rgba(0,0,0,.3)', textAlign: 'center' }}>
      <button aria-label="Close" onClick={onClose} style={{ position: 'absolute', top: 8, right: 8, width: 40, height: 40, borderRadius: '50%', border: 0, background: '#111', color: '#fff', cursor: 'pointer', zIndex: 1 }}><X size={18} /></button>
      {poster ? (safe ? <Action>{img}</Action> : img) : (
        <div style={{ padding: '2.5rem 1.5rem 1.5rem', display: 'grid', gap: 12 }}>
          {p.layout === 'lead' && img}
          {p.label && <small style={{ color: '#C8102E', fontWeight: 700, letterSpacing: 1 }}>{p.label}</small>}
          <h2 style={{ fontSize: '1.5rem', color: 'inherit' }}>{p.heading}</h2>
          <p style={{ color: 'inherit' }}>{p.description}</p>
          {p.layout === 'small' && img}
          {safe && p.cta && <Action style={{ padding: '.8rem 1rem', borderRadius: 999, background: p.button || '#C8102E', color: '#fff', fontWeight: 700 }}>{p.cta}</Action>}
          {p.secondary && <button onClick={onClose} style={{ background: 'none', border: 0, color: 'inherit', textDecoration: 'underline', minHeight: 40, cursor: 'pointer' }}>{p.secondary}</button>}
        </div>
      )}
    </div>
  )
}
