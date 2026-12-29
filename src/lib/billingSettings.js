import { supabase } from '@/lib/supabase'

export const DEFAULTS = {
  payName: 'Royal Graphix', paybill: '880100', account: '1006869882', otherMethods: '', instructions: '',
  deposit: 50, paymentTerms: 'Deposit before work starts; the balance before final handover.',
  validityDays: 30, vatOn: false, vatRate: 16,
  receiptNotes: 'Royal Graphix acknowledges receipt of the above payment. Thank you for choosing Royal Graphix for your digital solutions.\n\nThis receipt is proof of payment received and should be retained for future reference. It does not replace the agreed project quotation, contract or terms of service.',
  terms: [
    'This quotation is valid until the stated expiry date.', 'Work begins after acceptance and receipt of the agreed initial payment.',
    'Only the services and deliverables listed here are included.', 'Changes or features outside this scope may attract extra charges.',
    'The client provides content, materials, feedback and approvals.', 'Revisions are limited to the number agreed in this quotation.',
    'Payments follow the agreed schedule.', 'Late materials, approvals or payments may delay the timeline.',
    'Domain, hosting, paid plugins, APIs and other third-party costs are excluded unless listed.', 'Maintenance and support are separate unless listed.',
    'Cancellation and refund arrangements must be agreed in writing.', 'Ownership of deliverables transfers according to the agreed payment and handover terms.',
    'Signing below confirms acceptance of this quotation and its conditions.',
  ].map((t, i) => `${i + 1}. ${t}`).join('\n'),
}

export async function loadSettings() {
  try {
    const { data } = await supabase.from('billing_settings').select('data').eq('id', 1).maybeSingle()
    return { ...DEFAULTS, ...data?.data }
  } catch { return DEFAULTS }
}

export const payText = s => [`M-PESA PAYBILL: ${s.paybill}`, `ACCOUNT NUMBER: ${s.account}`, `ACCOUNT NAME: ${s.payName}`, s.otherMethods, s.instructions].filter(Boolean).join('\n')
