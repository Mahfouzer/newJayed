import { JsonLd } from './JsonLd'
import { ORG_ID, SITE_URL } from '../../lib/seo'

export function OrganizationSchema() {
  const schema = {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'Jayed Studio',
    alternateName: 'چيد',
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo512.png`, width: 512, height: 512 },
    description:
      'Custom web and mobile app development for SMEs in Egypt and the Gulf. Building what matters, shipping what works.',
    email: 'info@jayed.studio',
    address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
    areaServed: ['Egypt', 'United Arab Emirates', 'Saudi Arabia', 'Kuwait', 'Qatar'].map((name) => ({ '@type': 'Country', name })),
    // ponytail: only profiles verified on 2026-12-06; add Instagram once the owner confirms it is official
    sameAs: ['https://www.linkedin.com/company/jayedstudio'],
  }

  return <JsonLd data={schema} />
}
