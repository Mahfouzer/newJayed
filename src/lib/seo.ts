import type { Lang } from './i18n'

export const SITE_URL = 'https://jayed.studio'
export const ORG_ID = `${SITE_URL}/#organization`
export const DEFAULT_SHARE_IMAGE = `${SITE_URL}/og/default.png`

/** Absolute URL for a site path; the home page keeps its trailing slash. */
export const absUrl = (path: string) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`)

/** Share image for a post, rendered by scripts/og-images.mjs. */
export const postImage = (slug: string) => `${SITE_URL}/og/blog/${slug}.png`

/** Swaps the English brand suffix for the Arabic one in Arabic mode. */
export const localizeTitle = (title: string, lang: Lang) =>
  lang === 'ar' ? title.replace(/\s*\|\s*Jayed Studio\s*$/, ' | جيد ستوديو') : title

/** Head for an unknown slug: a title, and kept out of the index. */
export const notFoundHead = (title: string) => ({ meta: [{ title }, { name: 'robots', content: 'noindex' }] })

/** Title, description, canonical, Open Graph and Twitter tags for one page, from one set of inputs. */
export function seoHead({ path, title, description, image = DEFAULT_SHARE_IMAGE, type = 'website' }: {
  path: string
  title: string
  description: string
  image?: string
  type?: 'website' | 'article'
}) {
  const url = absUrl(path)
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:type', content: type },
      { property: 'og:url', content: url },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: image },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}
