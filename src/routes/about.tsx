import { createFileRoute, Link } from '@tanstack/react-router'
import { Check, X } from 'lucide-react'
import { FadeIn } from '../components/ui/FadeIn'
import { PageHero, pillWhite } from '../components/ui/OrangeCard'
import { OrganizationSchema } from '../components/seo/OrganizationSchema'
import { useI18n } from '../lib/i18n'

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: 'About - Jayed Studio | Good Enough.' },
      {
        name: 'description',
        content:
          'An Egyptian software studio. We build websites, mobile apps, and e-commerce for SMEs across Egypt and the Gulf. Honest pricing. Real timelines.',
      },
      { property: 'og:title', content: 'About - Jayed Studio | Good Enough.' },
    ],
    links: [{ rel: 'canonical', href: 'https://jayed.studio/about' }],
  }),
  component: AboutPage,
})

const CITIES = {
  en: [['Cairo', 'Studio'], ['Riyadh', 'Clients'], ['Dubai', 'Clients'], ['Kuwait City', 'Clients'], ['Doha', 'Clients']],
  ar: [['القاهرة', 'الاستوديو'], ['الرياض', 'عملاء'], ['دبي', 'عملاء'], ['مدينة الكويت', 'عملاء'], ['الدوحة', 'عملاء']],
}
const FEATURES = {
  en: [['Booking that works', true], ['Payments that land', true], ['AI chatbot', false], ['Loyalty points', false], ['Social feed', false], ['Gamification', false]],
  ar: [['حجز يعمل', true], ['مدفوعات تصل', true], ['روبوت محادثة بالذكاء الاصطناعي', false], ['نقاط ولاء', false], ['خلاصة اجتماعية', false], ['تحويل التجربة للعبة', false]],
}

const card = 'mx-auto w-full max-w-sm rounded-3xl border border-[var(--c-gborder-md)] bg-[var(--c-paper)] p-7 shadow-[0_30px_60px_-40px_rgba(71,24,7,0.35)]'

function CitiesCard({ lang }: { lang: 'en' | 'ar' }) {
  return (
    <div className={`${card} rotate-[-1.5deg]`}>
      {CITIES[lang].map(([city, role], i) => (
        <div key={city} className="flex items-center justify-between border-b border-dashed border-[var(--c-ink)]/10 py-3 last:border-0">
          <span className="flex items-center gap-3 text-[16px] text-[var(--c-ink)]">
            <span className={`h-2.5 w-2.5 rounded-full ${i === 0 ? 'bg-[#F55E00]' : 'bg-[var(--c-ink)]/20'}`} />
            {city}
          </span>
          <span className={`font-mono text-[12px] uppercase tracking-[0.06em] ${i === 0 ? 'text-[#C2410C]' : 'text-[var(--c-ink)]/45'}`}>{role}</span>
        </div>
      ))}
    </div>
  )
}

function LanguageCard() {
  return (
    <div className={`${card} rotate-[1.5deg] text-center`}>
      <p className="font-arabic text-[5.5rem] leading-none text-[#F55E00]">چيد</p>
      <div className="my-5 flex items-center justify-center gap-3 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--c-ink)]/45">
        <span className="h-px w-8 bg-[var(--c-ink)]/15" />عربي · English<span className="h-px w-8 bg-[var(--c-ink)]/15" />
      </div>
      <p className="font-[family-name:var(--font-display)] text-[2.5rem] leading-none text-[var(--c-ink)]">good.</p>
    </div>
  )
}

function FeaturesCard({ lang }: { lang: 'en' | 'ar' }) {
  return (
    <div className={`${card} rotate-[-1deg]`}>
      {FEATURES[lang].map(([name, keep]) => (
        <div key={name as string} className="flex items-center gap-3 py-2">
          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${keep ? 'bg-[#F55E00] text-white' : 'bg-[var(--c-ink)]/8 text-[var(--c-ink)]/40'}`}>
            {keep ? <Check size={14} strokeWidth={2.5} /> : <X size={14} strokeWidth={2.5} />}
          </span>
          <span className={`text-[16px] ${keep ? 'text-[var(--c-ink)]' : 'text-[var(--c-ink)]/40 line-through decoration-[#C2410C]/60'}`}>{name}</span>
        </div>
      ))}
    </div>
  )
}

function AboutPage() {
  const { t, lang } = useI18n()
  const a = t.aboutPage
  const bodies = [a.body1, a.body2, a.body3]
  const visuals = [<CitiesCard lang={lang} />, <LanguageCard />, <FeaturesCard lang={lang} />]

  return (
    <div className="bg-[var(--c-bg)]">
      <OrganizationSchema />

      <PageHero
        label={a.label}
        title={<>{a.heroPrefix}<span className="font-arabic">چيد</span>{a.heroSuffix}</>}
        sub={<><p className="m-0 text-white/85">{a.tagline1}</p><p className="m-0 mt-1">{a.tagline2}</p></>}
      >
        <Link to="/quote" className={pillWhite}>{a.cta}</Link>
      </PageHero>

      <section className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <FadeIn className="mb-20 max-w-2xl">
          <h2 className="text-[var(--c-hi)]" style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.5rem)', lineHeight: 1.02 }}>{a.rowsHeading}</h2>
        </FadeIn>
        <div className="space-y-24 md:space-y-32">
          {bodies.map((body, i) => (
            <FadeIn key={i}>
              <div className="grid items-center gap-12 md:grid-cols-2 md:gap-20">
                <div className={i % 2 ? 'md:order-2' : ''}>
                  <p className="mb-4 font-mono text-[12px] uppercase tracking-[0.08em] text-[#C2410C]">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mb-5 font-[family-name:var(--font-display)] font-normal text-[var(--c-hi)]" style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', lineHeight: 1.05 }}>{a.rowTitles[i]}</h3>
                  <p className="max-w-md text-[17px] leading-relaxed text-[var(--c-body)]">{body}</p>
                </div>
                {visuals[i]}
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      <section className="px-6 pb-28 text-center md:pb-36">
        <FadeIn>
          <p className="mx-auto max-w-3xl font-[family-name:var(--font-display)] text-[var(--c-hi)]" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)', lineHeight: 1.05 }}>
            {a.quote1}
            <br />
            <span className="text-[#C2410C]">{a.quote2}</span>
          </p>
          <Link to="/quote" className="mt-10 inline-flex rounded-full bg-[#C2410C] px-7 py-3.5 text-[15px] font-medium text-white no-underline transition-colors hover:bg-[#9A3412]">{a.cta}</Link>
        </FadeIn>
      </section>
    </div>
  )
}
