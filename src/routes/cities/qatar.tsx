import { createFileRoute } from '@tanstack/react-router'
import { CityPage } from '../../components/pages/CityPage'
import { translations } from '../../lib/i18n'
import { seoHead } from '../../lib/seo'

export const Route = createFileRoute('/cities/qatar')({
  head: () => seoHead({ path: '/cities/qatar', ...translations.en.pageMeta.cities.qatar }),
  component: QatarPage,
})

function QatarPage() {
  return <CityPage city="Doha" country="Qatar" slug="qatar" flag="🇶🇦" />
}
