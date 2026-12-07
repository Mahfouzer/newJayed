import { createFileRoute } from '@tanstack/react-router'
import { CityPage } from '../../components/pages/CityPage'
import { translations } from '../../lib/i18n'
import { seoHead } from '../../lib/seo'

export const Route = createFileRoute('/cities/cairo')({
  head: () => seoHead({ path: '/cities/cairo', ...translations.en.pageMeta.cities.cairo }),
  component: CairoPage,
})

function CairoPage() {
  return <CityPage city="Cairo" country="Egypt" slug="cairo" flag="🇪🇬" />
}
