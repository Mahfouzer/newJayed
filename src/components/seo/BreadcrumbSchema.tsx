import { JsonLd } from './JsonLd'
import { absUrl } from '../../lib/seo'

/** BreadcrumbList from ordered { name, path } pairs, e.g. Home > Projects > Samama. */
export function BreadcrumbSchema({ items }: { items: { name: string; path: string }[] }) {
  const schema = {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absUrl(path),
    })),
  }

  return <JsonLd data={schema} />
}
