import { PageHero, pillWhite } from '../ui/OrangeCard'
import { Link } from '@tanstack/react-router'
import { useI18n } from '../../lib/i18n'
import { Services } from '../sections/Services'
import { Process } from '../sections/Process'
import { Testimonials } from '../sections/Testimonials'
import { QuoteSection } from '../sections/QuoteSection'
import { CitySchema } from '../seo/CitySchema'

/** Arabic names for the city and country props, so Arabic copy never embeds a Latin name. */
const AR_NAMES: Record<string, string> = {
  Cairo: 'القاهرة', Egypt: 'مصر', Dubai: 'دبي', UAE: 'الإمارات', Riyadh: 'الرياض',
  'Saudi Arabia': 'السعودية', Kuwait: 'الكويت', Doha: 'الدوحة', Qatar: 'قطر',
}

interface CityPageProps {
  city: string
  country: string
  slug: string
  flag: string
}

export function CityPage({ city, country, slug }: CityPageProps) {
  const { t, lang } = useI18n()
  const name = (s: string) => (lang === 'ar' ? (AR_NAMES[s] ?? s) : s)

  return (
    <div className="bg-[var(--c-bg)]">
      <CitySchema city={city} country={country} slug={slug} />

      <PageHero
        label={<>{name(city)}{lang === 'ar' ? '، ' : ', '}{name(country)}</>}
        title={t.cityPage.heroHeadline.replace('{city}', name(city))}
        sub={<>{t.cityPage.heroSub.replace('{city}', name(city))} <strong className="font-semibold">{t.cityPage.heroStrong}</strong></>}
      >
        <Link to="/quote" className={pillWhite}>{t.cityPage.cta}</Link>
      </PageHero>

      <Services />
      <Process />

      <Testimonials />

      <QuoteSection />
    </div>
  )
}
