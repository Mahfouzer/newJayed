import { createFileRoute } from '@tanstack/react-router'
import { WorkPage } from './work'
import { translations } from '../lib/i18n'
import { seoHead } from '../lib/seo'

export const Route = createFileRoute('/projects')({
  head: () => seoHead({ path: '/projects', ...translations.en.pageMeta.work }),
  component: WorkPage,
})

