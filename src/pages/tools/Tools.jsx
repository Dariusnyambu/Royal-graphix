import { Link } from 'react-router-dom'
import { FileText, Calculator, QrCode, Globe, Search } from 'lucide-react'
import SEO from '@/components/seo/SEO'
import PageWrapper from '@/components/ui/PageWrapper'

const TOOLS = [
  ['/tools/domain', Globe, 'Domain Name Checker', 'See whether your business name is free across popular domain endings.', 'New businesses, organisations and creators choosing a name.'],
  ['/tools/seo', Search, 'Website SEO Checker', 'Get a score for one page, with the problems found and how to fix them.', 'Anyone who already has a website.'],
  ['/tools/invoice', FileText, 'Invoice Generator', 'Create a branded invoice with your logo, colour and VAT, then save it as a PDF.', 'Shops, freelancers, consultants and service businesses.'],
  ['/tools/qr-code', QrCode, 'QR Code Generator', 'Turn a link or text into a QR code in your brand colours, ready to print.', 'Restaurants, event organisers, retailers and anyone with a link to share.'],
  ['/tools/cost-calculator', Calculator, 'Website Cost Calculator', 'Choose your pages and features to see an estimate and request a quotation.', 'Businesses, organisations and individuals planning a website.'],
]

export default function Tools() {
  return (
    <PageWrapper>
      <SEO path="/tools" title="Free Business Tools" description="Free business tools from Royal Graphix." />
      <section style={{ padding: '4rem 1.25rem', textAlign: 'center', background: 'linear-gradient(135deg,#111,#3a0a12)', color: '#fff' }}>
        <h1 style={{ fontSize: 'clamp(2rem,5vw,3rem)', color: '#fff' }}>Free Business Tools</h1>
        <p style={{ maxWidth: 520, margin: '1rem auto 0', color: '#eee' }}>Simple tools for any brand. No account needed.</p>
      </section>
      <section style={{ padding: '3rem 1.25rem' }}>
        <div className="container rg-tools">
          {TOOLS.map(([to, Icon, name, text, who]) => (
            <Link key={to} to={to} className="rg-tool">
              <Icon /><h2>{name}</h2><p>{text}</p><small><b>Who can use it:</b> {who}</small><span>Open tool →</span>
            </Link>
          ))}
        </div>
        <p style={{ textAlign: 'center', marginTop: '2.5rem' }}>Need a website for your business? <Link to="/contact" style={{ color: '#C8102E' }}>Talk to Royal Graphix</Link></p>
      </section>
    </PageWrapper>
  )
}
