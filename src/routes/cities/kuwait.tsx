import { createFileRoute } from '@tanstack/react-router'
import { CityPage } from '../../components/pages/CityPage'
import { translations } from '../../lib/i18n'
import { seoHead } from '../../lib/seo'

export const Route = createFileRoute('/cities/kuwait')({
  head: () => seoHead({ path: '/cities/kuwait', ...translations.en.pageMeta.cities.kuwait }),
  component: KuwaitPage,
})

function KuwaitPage() {
  return <CityPage city="Kuwait" country="Kuwait" slug="kuwait" flag="🇰🇼" />
}
