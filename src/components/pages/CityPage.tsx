import { PageHero, pillWhite } from '../ui/OrangeCard'
import { Link } from '@tanstack/react-router'
import { useI18n } from '../../lib/i18n'
import { Services } from '../sections/Services'
import { Process } from '../sections/Process'
import { Testimonials } from '../sections/Testimonials'
import { QuoteSection } from '../sections/QuoteSection'
import { LocalBusinessSchema } from '../seo/LocalBusinessSchema'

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

      <Testimonials />

      <QuoteSection />
    </div>
  )
}
