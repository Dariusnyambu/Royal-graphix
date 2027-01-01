const B = 'Business & Finance', D = 'Documents & Productivity', M = 'Marketing & Communication', W = 'Website & SEO'
export const TOOLS = [
  ['invoice', D, 'Invoice Generator', 'Branded invoices with discounts and VAT.', 'Shops, freelancers and service businesses.'],
  ['quotation', D, 'Quotation Generator', 'Price a job with a validity date and acceptance space.', 'Contractors, suppliers and freelancers.'],
  ['receipt', D, 'Receipt Generator', 'Record a payment and show any balance.', 'Any business that takes payments.'],
  ['profit', B, 'Profit and Pricing Calculator', 'Selling price, margin, markup and break-even.', 'Traders, makers and retailers.'],
  ['vat', B, 'VAT and Tax Calculator', 'Add or extract VAT at your rate.', 'Business owners and bookkeepers.'],
  ['loan', B, 'Loan Calculator', 'See repayments and compare offers.', 'Anyone planning to borrow.'],
  ['cash-flow', B, 'Cash Flow Tracker', 'Track income and expenses on your device.', 'Small businesses and side hustles.'],
  ['qr-code', M, 'QR Code Generator', 'Share posters, menus and links with a QR code.', 'Restaurants, events and retailers.'],
  ['whatsapp-link', M, 'WhatsApp Link Generator', 'Click-to-chat link with a ready message.', 'Anyone taking orders on WhatsApp.'],
  ['seo', W, 'Website SEO Checker', 'Score a page and see what to fix.', 'Website owners.'],
  ['domain', W, 'Domain Name Checker', 'Check a name across popular endings.', 'New businesses and creators.'],
  ['cost-calculator', W, 'Website Cost Calculator', 'Estimate a website and request a quote.', 'Anyone planning a website.'],
  ['print-size', 'Printing & Branding', 'Print Size and DPI Calculator', 'Check whether an image is sharp enough to print.', 'Designers, printers and marketers.'],
  ['palette', 'Image & Graphic Design', 'Colour Palette Generator', 'Palettes and gradients with copy and export.', 'Designers and brand owners.'],
  ['fonts', 'Image & Graphic Design', 'Font Pairing Tool', 'Preview heading and body fonts and copy the CSS.', 'Designers and content creators.'],
  ['compress', 'Image & Graphic Design', 'Image Compressor', 'Shrink images on your own device.', 'Website owners and creators.'],
  ['remove-bg', 'Image & Graphic Design', 'Background Remover', 'Cut out the background from photos of people.', 'Sellers, designers and job seekers.'],
  ['poster', 'Image & Graphic Design', 'Offer Poster Creator', 'Design sale and offer posters from templates.', 'Shops, supermarkets, boutiques and restaurants.'],
  ['letterhead', 'Printing & Branding', 'Business Letterhead Creator', 'Make a print-ready A4 letterhead.', 'Companies, schools, churches and consultants.'],
  ['gradient', 'Image & Graphic Design', 'Gradient Generator', 'Make and download gradients with ready CSS.', 'Designers and website owners.'],
].map(([slug, category, name, description, who], i) => ({ slug, category, name, description, who, sort: i, enabled: true, featured: ['invoice', 'profit', 'seo'].includes(slug), badge: '' }))

export const merge = rows => TOOLS.map(t => ({ ...t, ...rows?.find(r => r.slug === t.slug)?.data })).sort((a, b) => a.sort - b.sort)
