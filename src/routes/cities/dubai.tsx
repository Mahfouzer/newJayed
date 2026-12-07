import { createFileRoute } from '@tanstack/react-router'
import { CityPage } from '../../components/pages/CityPage'
import { translations } from '../../lib/i18n'
import { seoHead } from '../../lib/seo'

export const Route = createFileRoute('/cities/dubai')({
  head: () => seoHead({ path: '/cities/dubai', ...translations.en.pageMeta.cities.dubai }),
  component: DubaiPage,
})

function DubaiPage() {
  return <CityPage city="Dubai" country="UAE" slug="dubai" flag="🇦🇪" />
}
