import { createFileRoute } from '@tanstack/react-router'
import { BlogPage } from './blog'
import { translations } from '../lib/i18n'
import { seoHead } from '../lib/seo'

export const Route = createFileRoute('/blogs')({
  head: () => seoHead({ path: '/blogs', ...translations.en.pageMeta.blog }),
  component: BlogPage,
})

