import { APP_NAME, APP_EMAIL, APP_PHONE, APP_LOCATION } from '@/lib/constants'

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
export const money = n => `KES ${Number(n).toLocaleString('en-KE', { maximumFractionDigits: 2 })}`

// Branded A4 sheet; the print dialog's "Save as PDF" downloads it
export function printDoc({ title, number, date, client = [], head = ['Description', 'Amount'], rows, totals, notes, sections = [] }) {
  const list = a => a.filter(Boolean).map(esc).join('<br>')
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0'
  frame.onload = () => { frame.contentWindow.onafterprint = () => frame.remove(); frame.contentWindow.print() }
  frame.srcdoc = `<title>${esc(number)}</title><style>
    @page{size:A4;margin:14mm 14mm 18mm;@bottom-right{content:"Page " counter(page) " of " counter(pages);font:10px Arial}@bottom-left{content:"Royal Graphix · royalgraphix.co.ke";font:10px Arial}} tr{break-inside:avoid} h3{color:#C8102E;margin:18px 0 4px;break-after:avoid} body{font:13px Arial,sans-serif;color:#111;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    header{display:flex;justify-content:space-between;border-bottom:6px solid #C8102E;padding-bottom:14px}
    img{height:64px} h1{color:#C8102E;margin:20px 0 4px} table{width:100%;border-collapse:collapse;margin-top:20px}
    th{background:#111;color:#fff} th,td{padding:8px;text-align:left;border-bottom:1px solid #ddd} td:last-child,th:last-child{text-align:right}
    .t{text-align:right;margin-top:12px;font-size:15px;line-height:1.7} p{white-space:pre-wrap}</style>
    <header><img src="${window.location.origin}/logo.png" alt=""><div style="text-align:right"><b>${APP_NAME.toUpperCase()}</b><br><i>Your brand, our passion</i><br>royalgraphix.co.ke<br>${list([APP_LOCATION, APP_PHONE, APP_EMAIL])}</div></header>
    <h1>${esc(title)}</h1><div>${list([`No. ${number}`, `Date: ${date}`])}</div><p>${list(client)}</p>
    <table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>${rows.map(r => `<tr>${r.map(c => `<td style="white-space:pre-wrap">${esc(c)}</td>`).join('')}</tr>`).join('')}</table>
    <div class="t">${totals.map(([l, v]) => `<div>${esc(l)}: <b>${esc(v)}</b></div>`).join('')}</div><p>${esc(notes)}</p>${sections.filter(s => s[1]).map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join('')}<p style="color:#555;font-size:11px">Royal Graphix is a digital solutions studio specialising in website design and development, custom web applications and mobile apps.</p>`
  document.body.appendChild(frame)
}
