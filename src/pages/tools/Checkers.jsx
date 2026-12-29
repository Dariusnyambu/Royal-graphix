import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'
import { supabase } from '@/lib/supabase'
import { printDoc } from '@/lib/brandedDoc'

function Checker({ action, path, title, label, placeholder, cta, children }) {
  const [value, setValue] = useState('')
  const [data, setData] = useState(null)
  const [busy, setBusy] = useState(false)
  const run = async () => {
    if (!value.trim()) return
    setBusy(true); setData(null)
    try {
      const { data, error } = await supabase.functions.invoke('site-tools', { body: { action, value } })
      setData(error ? { error: 'The checker is unavailable right now.' } : data)
    } catch { setData({ error: 'The checker is unavailable right now.' }) }
    setBusy(false)
  }
  return (
    <PageWrapper>
      <SEO path={path} title={title} description={`Free ${title} from Royal Graphix.`} />
      <section style={{ padding: '3rem 1.25rem' }}>
        <div className="rg-page">
          <h1>{title}</h1>
          <label>{label}<input className="input-base" placeholder={placeholder} value={value} onChange={e => setValue(e.target.value)} onKeyDown={e => e.key === 'Enter' && !busy && run()} /></label>
          <button className="btn btn-primary" disabled={busy} onClick={run}>{busy ? 'Checking…' : 'Check'}</button>
          {data?.error ? <p role="alert">{data.error}</p> : data && children(data)}
          <Link to="/contact" className="btn btn-outline">{cta}</Link>
        </div>
      </section>
    </PageWrapper>
  )
}

const WORDS = { available: '✅ Appears available', taken: '❌ Taken', unverified: '⚠️ Could not verify' }

export const DomainChecker = () => (
  <Checker action="domain" path="/tools/domain" title="Domain Name Checker" label="Domain name you want" placeholder="yourbusiness" cta="Let Royal Graphix register it and build your website">
    {d => <>
      {d.results.map(r => <div key={r.domain} className="rg-row"><strong>{r.domain}</strong><span>{WORDS[r.status]}</span></div>)}
      {d.suggestions.length > 0 && <p>Other options: {d.suggestions.map(s => s.domain).join(', ')}</p>}
      <p>Confirm availability and price with a registrar: <a href="https://kenic.or.ke" target="_blank" rel="noreferrer">KeNIC (.ke)</a>, <a href="https://www.namecheap.com" target="_blank" rel="noreferrer">Namecheap</a>, <a href="https://porkbun.com" target="_blank" rel="noreferrer">Porkbun</a>.</p>
    </>}
  </Checker>
)

export const SeoChecker = () => (
  <Checker action="seo" path="/tools/seo" title="Website SEO Checker" label="Website address" placeholder="yourbusiness.co.ke" cta="Request professional SEO help">
    {d => <>
      <h2>Score: {d.score} / 100</h2>
      <progress max="100" value={d.score} style={{ width: '100%', accentColor: '#C8102E' }} />
      <p>{d.checks.filter(c => c.status === 'passed').length} passed, {d.checks.filter(c => c.status === 'failed').length} failed, {d.checks.filter(c => c.status === 'unverified').length} not verified. One page checked: {d.url}</p>
      {d.checks.map(c => (
        <div key={c.name} className="card" style={{ padding: '.9rem' }}>
          <strong>{c.status === 'passed' ? '✅' : c.status === 'failed' ? '❌' : '⚠️'} {c.name}</strong>
          <p>{c.category}{c.status === 'failed' && `, ${c.severity}: ${c.fix}`}</p>
        </div>
      ))}
      <button className="btn btn-primary" onClick={() => printDoc({ title: 'SEO audit report', number: new URL(d.url).hostname, date: new Date().toLocaleDateString('en-KE'), client: [d.url], head: ['Check', 'Result'], rows: d.checks.map(c => [c.status === 'failed' ? `${c.name}\n${c.severity}: ${c.fix}` : c.name, c.status]), totals: [['SEO score', `${d.score} / 100`]] })}>Download report (PDF)</button>
    </>}
  </Checker>
)
