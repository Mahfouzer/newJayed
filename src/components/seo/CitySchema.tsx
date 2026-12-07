import { JsonLd } from './JsonLd'
import { ORG_ID, SITE_URL } from '../../lib/seo'

/** Gulf city pages describe a Service the studio provides there; Cairo, where the studio is, describes the studio itself. */
export function CitySchema({ city, country, slug }: { city: string; country: string; slug: string }) {
  const url = `${SITE_URL}/cities/${slug}`
  // the page label says 'UAE'; the schema uses the full name, matching the Organization's areaServed
  const areaServed = { '@type': 'City', name: city, containedInPlace: { '@type': 'Country', name: country === 'UAE' ? 'United Arab Emirates' : country } }
  const schema =
    slug === 'cairo'
      ? {
          '@type': 'ProfessionalService',
          '@id': `${url}#studio`,
          name: 'Jayed Studio',
          url,
          email: 'info@jayed.studio',
          address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
          parentOrganization: { '@id': ORG_ID },
          areaServed,
        }
      : {
          '@type': 'Service',
          '@id': `${url}#service`,
          serviceType: 'Custom web and mobile app development',
          name: `Web and mobile app development in ${city}`,
          url,
          provider: { '@id': ORG_ID },
          areaServed,
        }

  return <JsonLd data={schema} />
}
