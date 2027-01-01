import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { ThemeProvider } from '@/context/ThemeContext'
import { AuthProvider } from '@/context/AuthContext'
import MainLayout from '@/layouts/MainLayout'
import AdminLayout from '@/layouts/AdminLayout'
import ProtectedRoute from '@/components/ui/ProtectedRoute'
import SmartPopups from '@/components/ui/SmartPopups'

// Pages
import Home from '@/pages/Home'
import Services from '@/pages/Services'
import ServiceDetail from '@/pages/ServiceDetail'
import Portfolio from '@/pages/Portfolio'
import PortfolioDetail from '@/pages/PortfolioDetail'
import Blog from '@/pages/Blog'
import BlogArticle from '@/pages/BlogArticle'
import Pricing from '@/pages/Pricing'
import Contact from '@/pages/Contact'
import Reviews from '@/pages/Reviews'
import Careers from '@/pages/Careers'
import AdminDashboard from '@/pages/admin/Dashboard'
import AdminPortfolio from '@/pages/admin/Portfolio'
import AdminSubmissions from '@/pages/admin/Submissions'
import AdminContacts from '@/pages/admin/Contacts'
import AdminAnalytics from '@/pages/admin/Analytics'
import AdminBlog from '@/pages/admin/Blog'
import AdminReviews from '@/pages/admin/Reviews'
import AdminCareers from '@/pages/admin/Careers'
import AdminJobs from '@/pages/admin/Jobs'
import AdminServices from '@/pages/admin/Services'
import AdminSettings from '@/pages/admin/Settings'
import AdminProjects from '@/pages/admin/Projects'
import AdminLogin from '@/pages/admin/Login'
import TrackProject from '@/pages/TrackProject'
import Refer from '@/pages/Refer'
import AdminReferrals from '@/pages/admin/Referrals'
import NotFound from '@/pages/NotFound'
import QrGenerator from '@/pages/tools/QrGenerator'
import HeroSlides from '@/pages/admin/HeroSlides'
import { DomainChecker, SeoChecker } from '@/pages/tools/Checkers'
import PromoPopup from '@/components/popup/PromoPopup'
import Popups from '@/pages/admin/Popups'
import { ProfitCalculator, WhatsAppLink } from '@/pages/tools/MoreTools'
import { VatCalculator, LoanCalculator, CashFlow } from '@/pages/tools/MoneyTools'
import ToolGate from '@/components/ToolGate'
import ToolSettings from '@/pages/admin/ToolSettings'
import QuoteAccept from '@/pages/QuoteAccept'
import ToolExtras from '@/components/ToolExtras'
import { PrintSize, PaletteTool, FontPairing, Compressor, RemoveBg } from '@/pages/tools/DesignTools'
import { PosterCreator, LetterheadCreator } from '@/pages/tools/DesignStudio'
import { ImageView } from '@/components/tools/Extras'
import GradientTool from '@/pages/tools/GradientTool'
import Tools from '@/pages/tools/Tools'
import InvoiceGenerator from '@/pages/tools/InvoiceGenerator'
import CostCalculator from '@/pages/tools/CostCalculator'
import CalculatorPricing from '@/pages/admin/CalculatorPricing'
import AdminBilling from '@/pages/admin/Billing'
import PaymentSettings from '@/pages/admin/PaymentSettings'
import KitaKnowledge from '@/pages/admin/KitaKnowledge'
import KitaConversations from '@/pages/admin/KitaConversations'

export default function App() {
  const location = useLocation()

  return (
    <ThemeProvider>
      <AuthProvider>
        {/* Smart popups — app download, Google review, social follow */}
        <div className="rg-smart"><SmartPopups /></div>
        <PromoPopup />
        <ToolGate />
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* Public site */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:slug" element={<ServiceDetail />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/portfolio/:slug" element={<PortfolioDetail />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogArticle />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/track" element={<TrackProject />} />
              <Route path="/refer" element={<Refer />} />
              <Route path="/quote/:id" element={<QuoteAccept />} />
              <Route path="/view/:file" element={<ImageView />} />
              <Route path="/tools" element={<Tools />} />
              <Route path="/tools/print-size" element={<PrintSize />} />
              <Route path="/tools/palette" element={<PaletteTool />} />
              <Route path="/tools/fonts" element={<FontPairing />} />
              <Route path="/tools/compress" element={<Compressor />} />
              <Route path="/tools/remove-bg" element={<RemoveBg />} />
              <Route path="/tools/poster" element={<PosterCreator />} />
              <Route path="/tools/letterhead" element={<LetterheadCreator />} />
              <Route path="/tools/gradient" element={<GradientTool />} />
              <Route path="/tools/invoice" element={<InvoiceGenerator />} />
              <Route path="/tools/quotation" element={<InvoiceGenerator kind="quotation" />} />
              <Route path="/tools/receipt" element={<InvoiceGenerator kind="receipt" />} />
              <Route path="/tools/vat" element={<VatCalculator />} />
              <Route path="/tools/loan" element={<LoanCalculator />} />
              <Route path="/tools/cash-flow" element={<CashFlow />} />
              <Route path="/tools/profit" element={<ProfitCalculator />} />
              <Route path="/tools/whatsapp-link" element={<WhatsAppLink />} />
              <Route path="/tools/domain" element={<DomainChecker />} />
              <Route path="/tools/seo" element={<SeoChecker />} />
              <Route path="/tools/qr-code" element={<QrGenerator />} />
              <Route path="/tools/cost-calculator" element={<CostCalculator />} />
            </Route>

            {/* Admin login (standalone) */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Protected admin */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="portfolio" element={<AdminPortfolio />} />
              <Route path="submissions" element={<AdminSubmissions />} />
              <Route path="contacts" element={<AdminContacts />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="blog" element={<AdminBlog />} />
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="careers" element={<AdminCareers />} />
              <Route path="jobs" element={<AdminJobs />} />
              <Route path="services" element={<AdminServices />} />
              <Route path="projects" element={<AdminProjects />} />
              <Route path="referrals" element={<AdminReferrals />} />
              <Route path="calculator" element={<CalculatorPricing />} />
              <Route path="billing" element={<AdminBilling />} />
              <Route path="tools" element={<ToolSettings />} />
              <Route path="popups" element={<Popups />} />
              <Route path="hero-slides" element={<HeroSlides />} />
              <Route path="payment-settings" element={<PaymentSettings />} />
              <Route path="kita" element={<KitaKnowledge />} />
              <Route path="kita-conversations" element={<KitaConversations />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
          <ToolExtras />
        </AnimatePresence>
      </AuthProvider>
    </ThemeProvider>
  )
}
