// Money is summed in cents to avoid floating point drift
const num = v => Math.max(0, Number(v) || 0)
export const lineCents = i => Math.round(num(i.qty) * num(i.price) * 100)
export function totals(items, vatOn, vatRate) {
  const sub = items.reduce((s, i) => s + lineCents(i), 0)
  const vat = vatOn ? Math.round(sub * num(vatRate) / 100) : 0
  return { sub, vat, total: sub + vat }
}
