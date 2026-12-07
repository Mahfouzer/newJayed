import { createFileRoute } from '@tanstack/react-router'
import { Hero } from '../components/sections/Hero'
import { Manifesto } from '../components/sections/Manifesto'
import { Services } from '../components/sections/Services'
import { Process } from '../components/sections/Process'
import { Work } from '../components/sections/Work'
import { Testimonials } from '../components/sections/Testimonials'
import { FAQSection } from '../components/sections/FAQSection'
import { QuoteSection } from '../components/sections/QuoteSection'
import { FAQSchema } from '../components/seo/FAQSchema'
import { translations } from '../lib/i18n'
import { seoHead } from '../lib/seo'

export const Route = createFileRoute('/')({
  head: () => seoHead({ path: '/', ...translations.en.pageMeta.home }),
  component: HomePage,
})

function HomePage() {
  return (
    <main>
      <Hero />
      <Manifesto />
      <Services />
      <Process />
      <Work />
      <Testimonials />
      <FAQSection />
      <QuoteSection />
      <FAQSchema />
    </main>
  )
}
