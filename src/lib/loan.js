export function loan(amount, annualRate, months, method) {
  const P = Math.max(0, Number(amount) || 0), a = Math.max(0, Number(annualRate) || 0) / 100
  const n = Math.min(480, Math.max(1, Math.floor(Number(months)) || 1)), r = a / 12
  const pay = method === 'flat' ? P * (1 + a * n / 12) / n : r ? P * r / (1 - (1 + r) ** -n) : P / n
  let balance = P
  const rows = Array.from({ length: n }, (_, i) => {
    const interest = method === 'flat' ? P * r : balance * r
    balance = Math.max(0, balance - (pay - interest))
    return { month: i + 1, interest, principal: pay - interest, balance }
  })
  return { pay, total: pay * n, interest: pay * n - P, rows }
}
