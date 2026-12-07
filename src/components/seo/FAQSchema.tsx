import { JsonLd } from './JsonLd'
import { useI18n } from '../../lib/i18n'

export function FAQSchema() {
  const { t } = useI18n()
  const items = t.faq.items

  const schema = {
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  }

  return <JsonLd data={schema} />
}
