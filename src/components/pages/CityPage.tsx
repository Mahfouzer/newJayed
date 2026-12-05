import { PageHero, pillWhite } from '../ui/OrangeCard'
import { Link } from '@tanstack/react-router'
import { FadeIn } from '../ui/FadeIn'
import { LtrIsolate } from '../ui/LtrIsolate'
import { useI18n } from '../../lib/i18n'
import { Services } from '../sections/Services'
import { Process } from '../sections/Process'
import { QuoteSection } from '../sections/QuoteSection'
import { LocalBusinessSchema } from '../seo/LocalBusinessSchema'

const testimonials = [
  {
    quote: "They're smart, professional, and understand customer requirements perfectly. Their experience across UI design, development, and UX was really valuable to us.",
    name: 'Max Broussard',
    role: 'Co-Founder @ Datajolt',
    flag: '🇺🇸',
    initial: 'M',
  },
  {
    quote: 'I was delighted to work with Jayed. The quality and professionalism exceeded our expectations. I am sure we will work together again.',
    name: 'Basel',
    role: 'Business Developer @ SKMD',
    flag: '🇦🇪',
    initial: 'B',
  },
]

interface CityPageProps {
  city: string
  country: string
  slug: string
  flag: string
}

export function CityPage({ city, country, slug }: CityPageProps) {
  const { t } = useI18n()

  return (
    <div className="bg-[var(--c-bg)]">
      <LocalBusinessSchema city={city} country={country} slug={slug} />

      <PageHero
        label={<>{city}, {country}</>}
        title={t.cityPage.heroHeadline}
        sub={<>{t.cityPage.heroSub.replace('{city}', city)} <strong className="font-semibold">{t.cityPage.heroStrong}</strong></>}
      >
        <Link to="/quote" className={pillWhite}>{t.cityPage.cta}</Link>
      </PageHero>

      <Services />
      <Process />

      {/* Testimonials */}
      <section className="section-gap bg-[var(--c-surface)]">
        <div className="max-w-6xl mx-auto px-6">
          <FadeIn className="mb-12">
            <h2
              className="font-medium text-[var(--c-hi)] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}
            >
              {t.cityPage.testimonialsHeading}
            </h2>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map(({ quote, name, role, flag: f, initial }, i) => (
              <FadeIn key={name} delay={i * 0.1}>
                <div className="relative p-6 rounded-2xl overflow-hidden bg-[var(--c-surface)]/80 border border-[var(--c-border)]/60 backdrop-blur-sm transition-colors duration-300 hover:border-[var(--c-border)] group">
                  <span className="absolute top-4 left-5 text-[80px] leading-none font-serif text-[#F55E00] opacity-[0.08] select-none pointer-events-none">
                    "
                  </span>
                  <LtrIsolate className="relative z-10">
                  <blockquote className="text-[var(--c-body)] text-[15px] leading-relaxed mb-5">
                    {quote}
                  </blockquote>
                  <footer className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#F55E00]/30 border border-[var(--c-border)] flex items-center justify-center text-[var(--c-hi)] text-[12px] font-semibold">
                      {initial}
                    </div>
                    <div>
                      <div className="text-[var(--c-hi)] text-[13px] font-semibold">{name} {f}</div>
                      <div className="text-[var(--c-muted)] text-[11px]">{role}</div>
                    </div>
                  </footer>
                  </LtrIsolate>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <QuoteSection />
    </div>
  )
}
