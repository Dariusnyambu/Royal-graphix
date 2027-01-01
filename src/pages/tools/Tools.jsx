import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, FileSignature, Receipt, Percent, BadgePercent, Landmark, Wallet, QrCode, MessageCircle, Search, Globe, Calculator, Blend, Megaphone, ScrollText, Printer, Palette, Type, Minimize2, Scissors } from 'lucide-react'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'
import { useTools } from '@/hooks/useTools'

const ICONS = { gradient: Blend, poster: Megaphone, letterhead: ScrollText, 'print-size': Printer, palette: Palette, fonts: Type, compress: Minimize2, 'remove-bg': Scissors, invoice: FileText, quotation: FileSignature, receipt: Receipt, profit: Percent, vat: BadgePercent, loan: Landmark, 'cash-flow': Wallet, 'qr-code': QrCode, 'whatsapp-link': MessageCircle, seo: Search, domain: Globe, 'cost-calculator': Calculator }

export default function Tools() {
  const [all] = useTools()
  const [find, setFind] = useState('')
  const [cat, setCat] = useState('All')
  const tools = all.filter(t => t.enabled)
  const stored = k => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } }
  const [favs, setFavs] = useState(() => stored('rg-fav-tools'))
  const recent = stored('rg-recent-tools').map(s => tools.find(t => t.slug === s)).filter(Boolean)
  const toggle = (e, slug) => { e.preventDefault(); const n = favs.includes(slug) ? favs.filter(x => x !== slug) : [...favs, slug]; setFavs(n); try { localStorage.setItem('rg-fav-tools', JSON.stringify(n)) } catch { /* private mode */ } }
  const shown = tools.filter(t => (cat === 'All' || t.category === cat) && `${t.name} ${t.description} ${t.who}`.toLowerCase().includes(find.toLowerCase()))
  const card = t => { const Icon = ICONS[t.slug]; return (
    <Link key={t.slug} to={`/tools/${t.slug}`} className="rg-tool">
      <Icon /><h2>{t.name}{t.badge && <em style={{ fontSize: 12, color: '#C8102E' }}> {t.badge}</em>}</h2><p>{t.description}</p><small><b>Who can use it:</b> {t.who}</small><span>Open tool →</span><button aria-label="Favourite" aria-pressed={favs.includes(t.slug)} onClick={e => toggle(e, t.slug)} style={{ alignSelf: 'flex-end', border: 0, background: 'none', fontSize: 24, minWidth: 40, minHeight: 40, color: '#C8102E', cursor: 'pointer' }}>{favs.includes(t.slug) ? '★' : '☆'}</button>
    </Link>
  ) }
  const featured = tools.filter(t => t.featured)
  return (
    <PageWrapper>
      <SEO path="/tools" title="Free Business Tools" description="Free invoice, pricing, VAT, QR and website tools for businesses in Kenya." />
      <section style={{ padding: '4rem 1.25rem', textAlign: 'center', background: 'linear-gradient(135deg,#111,#3a0a12)', color: '#fff' }}>
        <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)', color: '#fff' }}>Free Business Tools</h1>
        <input className="input-base" aria-label="Search tools" placeholder="Search tools" value={find} onChange={e => setFind(e.target.value)} style={{ maxWidth: 420, width: '100%', marginTop: '1.5rem' }} />
      </section>
      <section style={{ padding: '2.5rem 1.25rem' }}>
        <div className="container" style={{ display: 'grid', gap: '1.5rem' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {['All', ...new Set(tools.map(t => t.category))].map(c => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)} style={{ minHeight: 42, padding: '0 1rem', borderRadius: 999, border: '1px solid #C8102E', background: c === cat ? '#C8102E' : '#fff', color: c === cat ? '#fff' : '#C8102E', cursor: 'pointer' }}>{c}</button>)}
          </div>
          {!find && cat === 'All' && [['Your favourites', tools.filter(t => favs.includes(t.slug))], ['Recently used', recent]].map(([h, l]) => l.length > 0 && <div key={h}><h2>{h}</h2><div className="rg-tools">{l.map(card)}</div></div>)}
          {!find && cat === 'All' && featured.length > 0 && <><h2>Featured tools</h2><div className="rg-tools">{featured.map(card)}</div><h2>All tools</h2></>}
          <div className="rg-tools">{shown.map(card)}</div>
          {!shown.length && <p>No tools match your search.</p>}
          <p style={{ textAlign: 'center' }}>Need a website for your business? <Link to="/contact" style={{ color: '#C8102E' }}>Talk to Royal Graphix</Link></p>
        </div>
      </section>
    </PageWrapper>
  )
}
