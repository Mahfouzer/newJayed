import { createFileRoute } from '@tanstack/react-router'
import { CityPage } from '../../components/pages/CityPage'
import { translations } from '../../lib/i18n'
import { seoHead } from '../../lib/seo'

export const Route = createFileRoute('/cities/riyadh')({
  head: () => seoHead({ path: '/cities/riyadh', ...translations.en.pageMeta.cities.riyadh }),
  component: RiyadhPage,
})

function RiyadhPage() {
  return <CityPage city="Riyadh" country="Saudi Arabia" slug="riyadh" flag="🇸🇦" />
}
