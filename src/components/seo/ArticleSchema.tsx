import { JsonLd } from './JsonLd'
import { ORG_ID, SITE_URL, postImage } from '../../lib/seo'

interface ArticleSchemaProps {
  slug: string
  title: string
  description: string
  /** ISO 8601, e.g. '2026-04' (see isoMonth) */
  datePublished: string
}

const studio = { '@type': 'Organization', '@id': ORG_ID, name: 'Jayed Studio', url: `${SITE_URL}/` }

export function ArticleSchema({ slug, title, description, datePublished }: ArticleSchemaProps) {
  const url = `${SITE_URL}/blogs/${slug}`
  const schema = {
    '@type': 'BlogPosting',
    '@id': `${url}#post`,
    headline: title,
    description,
    datePublished,
    author: studio,
    publisher: { ...studio, logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo512.png` } },
    image: postImage(slug),
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  }

  return <JsonLd data={schema} />
}
