import { createFileRoute, notFound } from '@tanstack/react-router'
import { notFoundHead, seoHead } from '../lib/seo'
import { translations } from '../lib/i18n'
import { BreadcrumbSchema } from '../components/seo/BreadcrumbSchema'
import { ProjectDetailPageInner, getWorkCaseMeta } from './work_.$slug'

export { getWorkCaseMeta } from './work_.$slug'

export const Route = createFileRoute('/projects_/$slug')({
  head: ({ params }) => {
    const m = getWorkCaseMeta(params.slug)
    return m ? seoHead({ path: `/projects/${params.slug}`, title: m.title, description: m.description }) : notFoundHead(translations.en.pageMeta.workUnknown.title)
  },
  component: ProjectDetailPage,
})

function ProjectDetailPage() {
  const { slug } = Route.useParams()
  const meta = getWorkCaseMeta(slug)
  if (!meta) throw notFound()
  return (
    <>
      <BreadcrumbSchema items={[{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }, { name: meta.name, path: `/projects/${slug}` }]} />
      <ProjectDetailPageInner slug={slug} />
    </>
  )
}
