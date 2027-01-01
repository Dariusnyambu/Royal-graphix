// Print-safe layouts for invoices, quotations and receipts
const S = '.sheet', band = (bg, fg = '#fff') => `${S} .hd{background:${bg};color:${fg};margin:-24px -24px 16px;padding:24px}`
const th = (bg, fg = '#fff') => `${S} th{background:${bg};color:${fg}}`
const LAYOUTS = [
  () => `${S}{border-top:0!important}${S} .hd{border-bottom:1px solid #ddd;margin-bottom:16px}`,
  c => `${band(c)}${th('#222')}${S}{border-top:0!important}`,
  c => `${S}{font-family:Georgia,serif;border-top:0!important;border:3px double ${c}}${S} .hd,${S} .ti{text-align:center}${S} .hd img{margin:auto;display:block}`,
  c => `${S}{font-family:Georgia,serif;border-top:2px solid ${c}!important;border-bottom:2px solid ${c}}${S} .ti{border-left:4px solid ${c};padding-left:12px;margin-bottom:16px}${S} th{border-bottom:2px solid ${c}}`,
  c => `${S}{border-top:0!important;border-left:22px solid ${c};font-family:'Trebuchet MS',sans-serif}${S} .ti{text-align:right}`,
  c => `${S}{border-top:0!important;font-family:'Arial Narrow',Arial,sans-serif}${S} .ti div:first-child{font-size:38px!important;text-transform:uppercase}${S} .tot{background:${c};color:#fff;padding:12px}`,
  () => `${S}{border-top:0!important;font-family:'Courier New',monospace}${S} td,${S} th{border:1px solid #999!important}${th('#eee', '#111')}`,
  () => `${S}{font-family:Georgia,serif;border-top:0!important}${band('#0b0b0b', '#d4af37')}${th('#0b0b0b', '#d4af37')}${S} .tot{border-top:3px solid #d4af37}`,
  c => `${S}{border-top:0!important}${S} .hd{float:right;text-align:right;max-width:50%}${S} .ti{min-height:130px}${S} table{clear:both}${th(c)}`,
  c => `${S}{border-top:0!important}${band(`linear-gradient(120deg,${c},#1d1b4b)`)}${S} .hd{border-radius:0 0 40px 0}${S} tbody tr:nth-child(even){background:#f4f4f8}`,
]
const NAMES = {
  invoice: ['Modern Minimalist', 'Corporate Professional', 'Premium Executive', 'Elegant Business', 'Creative Agency', 'Bold Modern', 'Clean Accounting', 'Luxury Black and Gold', 'Blue Corporate', 'Contemporary Gradient'],
  quotation: ['Minimalist Quotation', 'Corporate Proposal', 'Premium Executive', 'Elegant Professional', 'Creative Agency', 'Construction and Engineering', 'Service Provider', 'Luxury Business', 'Modern Business', 'Modern Gradient'],
}
export const styleNames = kind => ['Classic', ...(NAMES[kind] || NAMES.invoice)]
export const styleCss = (i, color) => i > 0 ? LAYOUTS[i - 1](color) : ''
