import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTools } from '@/hooks/useTools'
import { supabase } from '@/lib/supabase'

// Related and popular tools, structured data and view counting for each tool page
export default function ToolExtras() {
  const { pathname } = useLocation()
  const [tools] = useTools()
  const [views, setViews] = useState([])
  const slug = pathname.startsWith('/tools/') ? pathname.slice(7) : ''
  useEffect(() => {
    if (!slug) return
    try { const k = 'rg-recent-tools', old = JSON.parse(localStorage.getItem(k)) || []; localStorage.setItem(k, JSON.stringify([slug, ...old.filter(x => x !== slug)].slice(0, 3))) } catch { /* private mode */ }
    ;(async () => {
      try {
        await supabase.rpc('bump_tool', { t: slug })
        setViews((await supabase.from('tool_views').select('*').order('views', { ascending: false })).data || [])
      } catch { /* optional */ }
    })()
  }, [slug])
  const tool = tools.find(t => t.slug === slug)
  if (!tool) return null
  const on = tools.filter(t => t.enabled && t.slug !== slug)
  const popular = views.map(v => on.find(t => t.slug === v.slug)).filter(Boolean).slice(0, 3)
  const json = { '@context': 'https://schema.org', '@type': 'WebApplication', name: tool.name, description: tool.description, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: 0, priceCurrency: 'KES' } }
  return (
    <aside style={{ padding: '0 1.25rem 3rem', textAlign: 'center' }}>
      <script type="application/ld+json">{JSON.stringify(json).replace(/</g, '\\u003c')}</script>
      {[['Related tools', on.filter(t => t.category === tool.category).slice(0, 3)], ['Popular tools', popular]].map(([h, list]) => list.length > 0 && (
        <div key={h}><h2 style={{ fontSize: '1.1rem', margin: '1rem 0 .5rem' }}>{h}</h2>
          {list.map(t => <Link key={t.slug} to={`/tools/${t.slug}`} style={{ display: 'inline-block', padding: '.6rem .9rem', color: '#C8102E' }}>{t.name}</Link>)}</div>
      ))}
    </aside>
  )
}
