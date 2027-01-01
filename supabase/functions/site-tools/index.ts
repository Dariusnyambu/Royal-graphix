import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const reply = (b: unknown) => new Response(JSON.stringify(b), { headers: { ...cors, 'Content-Type': 'application/json' } })
const wait = () => AbortSignal.timeout(8000)
const dns = async (name: string, type: string) => (await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`, { signal: wait() })).json()

const privateIp = (ip: string) => {
  const [a, b, c] = ip.split('.').map(Number)
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && (b === 168 || (b === 0 && (c === 0 || c === 2)))) ||
    (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) || (a === 203 && b === 0 && c === 113)
}

// SSRF guard: public hostnames only, re-checked on every redirect
async function safeFetch(link: string, method = 'GET') {
  let url = new URL(link)
  for (let hop = 0; hop < 4; hop++) {
    if (!/^https?:$/.test(url.protocol) || url.port || url.username || !/[a-z]/i.test(url.hostname.split('.').pop()!) || !url.hostname.includes('.') || /\.(local|internal|localhost)$/i.test(url.hostname)) throw new Error('That address is not allowed')
    const ips = ((await dns(url.hostname, 'A')).Answer || []).filter((x: any) => x.type === 1)
    if (!ips.length || ips.some((x: any) => privateIp(x.data))) throw new Error('That address could not be checked')
    const res = await fetch(url, { method, redirect: 'manual', signal: wait(), headers: { 'User-Agent': 'RoyalGraphixSEO/1.0' } })
    const to = res.headers.get('location')
    if (res.status < 300 || res.status > 399 || !to) return { res, url }
    url = new URL(to, url)
  }
  throw new Error('Too many redirects')
}

async function readText(res: Response) {
  const reader = res.body?.getReader(); if (!reader) return ''
  const dec = new TextDecoder(); let out = ''
  while (out.length < 1_500_000) { const { done, value } = await reader.read(); if (done) break; out += dec.decode(value, { stream: true }) }
  reader.cancel(); return out
}

async function domains(raw: string) {
  const name = String(raw || '').toLowerCase().trim().split('.')[0]
  if (!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(name)) throw new Error('Use letters, numbers and hyphens only')
  const boot = await (await fetch('https://data.iana.org/rdap/dns.json', { signal: wait() })).json()
  const check = async (domain: string) => {
    try {
      const base = boot.services.find((s: any) => s[0].includes(domain.split('.').pop()))?.[1]?.[0]
      if (base) {
        const r = await fetch(`${base.replace(/\/?$/, '/')}domain/${domain}`, { signal: wait() })
        return { domain, status: r.status === 200 ? 'taken' : r.status === 404 ? 'available' : 'unverified' }
      }
      // No registry lookup: DNS can show a name is in use, but never that it is free
      return { domain, status: (await dns(domain, 'NS')).Answer?.length ? 'taken' : 'unverified' }
    } catch { return { domain, status: 'unverified' } }
  }
  return {
    results: await Promise.all(['com', 'co.ke', 'ke', 'org', 'net', 'org.ke', 'africa'].map(e => check(`${name}.${e}`))),
    suggestions: (await Promise.all([`get${name}.com`, `${name}hq.com`, `${name}online.com`, `${name}kenya.com`].map(check))).filter(x => x.status === 'available'),
  }
}

async function seo(input: string) {
  const { res, url } = await safeFetch(/^https?:\/\//i.test(input) ? input : `https://${input}`)
  if (!res.ok || !res.headers.get('content-type')?.includes('text/html')) throw new Error(`The page could not be read (status ${res.status})`)
  const html = (await readText(res)).replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '')
  const tags = (n: string) => html.match(new RegExp(`<${n}\\b[^>]*>`, 'gi')) || []
  const attr = (t: string, a: string) => t.match(new RegExp(`\\s${a}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1]
  const meta = (k: string) => attr(tags('meta').find(t => (attr(t, 'name') || attr(t, 'property'))?.toLowerCase() === k) || '', 'content')
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim()
  const exists = async (path: string) => { try { return (await safeFetch(new URL(path, url).href)).res.ok } catch { return null } }
  const links = [...new Set(tags('a').map(t => { try { const u = new URL(attr(t, 'href')!, url); u.hash = ''; return attr(t, 'href') && u.host === url.host ? u.href : '' } catch { return '' } }).filter(Boolean))].slice(0, 10)
  const codes = await Promise.all(links.map(async l => { try { return (await safeFetch(l, 'HEAD')).res.status } catch { return 0 } }))
  const broken = links.filter((_, i) => codes[i] === 404 || codes[i] === 410)
  const imgs = tags('img'), noAlt = imgs.filter(t => !/\salt(\s|=|\/|>)/i.test(t)).length
  const desc = meta('description'), h1 = tags('h1').length
  const c = (category: string, name: string, ok: boolean | null, severity: string, fix: string, weight: number) =>
    ({ category, name, status: ok === null ? 'unverified' : ok ? 'passed' : 'failed', severity, fix, weight })
  const checks = [
    c('Content', 'Page title (10 to 65 characters)', !!title && title.length >= 10 && title.length <= 65, 'critical', 'Write a clear, unique title.', 15),
    c('Content', 'Meta description (50 to 160 characters)', !!desc && desc.length >= 50 && desc.length <= 160, 'warning', 'Summarise the page in the meta description.', 10),
    c('Content', `One H1 heading (found ${h1})`, h1 === 1, 'warning', 'Use exactly one main heading.', 10),
    c('Content', 'Subheadings (H2 or H3)', tags('h2').length + tags('h3').length > 0, 'informational', 'Break content up with subheadings.', 5),
    c('Content', `Image alt text (${noAlt} of ${imgs.length} missing)`, noAlt === 0, 'warning', 'Add alt text to images.', 10),
    c('Technical', 'HTTPS', url.protocol === 'https:', 'critical', 'Install an SSL certificate and redirect to HTTPS.', 15),
    c('Technical', 'Mobile viewport', !!meta('viewport'), 'critical', 'Add a viewport meta tag.', 10),
    c('Technical', 'Indexing allowed', !/noindex/i.test(`${meta('robots')} ${res.headers.get('x-robots-tag')}`), 'critical', 'Remove noindex if this page should appear in search.', 10),
    c('Technical', 'Canonical URL', tags('link').some(t => attr(t, 'rel') === 'canonical'), 'warning', 'Add a canonical link.', 5),
    c('Technical', 'robots.txt', await exists('/robots.txt'), 'informational', 'Add a robots.txt file.', 3),
    c('Technical', 'sitemap.xml', await exists('/sitemap.xml'), 'warning', 'Publish a sitemap.', 5),
    c('Sharing', 'Open Graph title and image', !!meta('og:title') && !!meta('og:image'), 'informational', 'Add og:title and og:image.', 5),
    c('Links', `Internal links (${broken.length} broken of ${links.length} tested)`, links.length ? broken.length === 0 : null, 'warning', `Fix: ${broken.join(', ')}`, 7),
  ]
  const known = checks.filter(x => x.status !== 'unverified')
  const sum = (a: typeof checks) => a.reduce((s, x) => s + x.weight, 0)
  return { url: url.href, checks, score: Math.round(sum(known.filter(x => x.status === 'passed')) / sum(known) * 100) }
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { action, value } = await req.json()
    if (!['domain', 'seo', 'import', 'qr-upload'].includes(action) || typeof value !== 'string' || value.length > (action === 'qr-upload' ? 4_200_000 : 300)) throw new Error('Invalid request')
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    if (action === 'import') {
      const { data } = await db.auth.getUser(req.headers.get('authorization')?.replace('Bearer ', '') || '')
      if (!data.user) throw new Error('Sign in as an admin')
      const { res } = await safeFetch(value)
      if (!res.ok || !res.headers.get('content-type')?.includes('text/html')) throw new Error('The page could not be read')
      const text = (await readText(res)).replace(/<(script|style|nav|footer)[\s\S]*?<\/\1>/gi, '').replace(/<\/(p|h[1-6]|li|div|section)>/gi, '\n\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/[ \t]+/g, ' ')
      return reply({ text })
    }
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
    const { count, error } = await db.from('tool_hits').select('*', { count: 'exact', head: true }).eq('ip', ip).gt('created_at', new Date(Date.now() - 600_000).toISOString())
    if (error) throw new Error('The tool is not set up yet')
    if ((count || 0) >= 10) throw new Error('Too many checks. Try again in 10 minutes.')
    await db.from('tool_hits').insert({ ip, action })
    if (action === 'qr-upload') {
      const type = value.match(/^data:image\/(png|jpeg|webp);base64,/)?.[1]
      if (!type) throw new Error('Unsupported image')
      const bytes = Uint8Array.from(atob(value.split(',')[1]), c => c.charCodeAt(0))
      const real = type === 'png' ? bytes[0] === 0x89 && bytes[1] === 0x50 : type === 'jpeg' ? bytes[0] === 0xff && bytes[1] === 0xd8 : bytes[8] === 0x57 && bytes[9] === 0x45
      if (!real) throw new Error('Unsupported image')
      const file = `${crypto.randomUUID()}.${type}`
      const up = await db.storage.from('qr-images').upload(file, bytes, { contentType: `image/${type}`, cacheControl: '31536000' })
      if (up.error) throw new Error('Upload failed')
      return reply({ file })
    }
    return reply(action === 'domain' ? await domains(value) : await seo(value.trim()))
  } catch (e) { return reply({ error: (e as Error).message }) }
})
