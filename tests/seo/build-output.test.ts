import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DIST, builtPaths, jsonLd, meta, page } from './dist'

const paths = builtPaths()

describe('every prerendered page', () => {
  it('covers the whole site (48 pages on 2026-12-06)', () => {
    expect(paths.length).toBeGreaterThanOrEqual(48)
  })

  it.each(paths)('%s has one h1, one canonical and a title', (p) => {
    const doc = page(p)
    expect(doc.querySelectorAll('h1').length).toBe(1)
    expect(doc.querySelectorAll('link[rel="canonical"]').length).toBe(1)
    expect(doc.title.length).toBeGreaterThan(0)
  })

  it.each(paths)('%s declares lang="en" dir="ltr" in the static HTML', (p) => {
    const html = page(p).documentElement
    expect([html.getAttribute('lang'), html.getAttribute('dir')]).toEqual(['en', 'ltr'])
  })
})

describe('head tags', () => {
  it.each(paths)('%s: og/twitter tags agree with canonical, title and description', (p) => {
    const doc = page(p)
    const description = meta(doc, 'description')
    expect(meta(doc, 'og:url')).toBe(doc.querySelector('link[rel="canonical"]')?.getAttribute('href'))
    expect(meta(doc, 'og:title')).toBe(doc.title)
    expect(meta(doc, 'twitter:title')).toBe(doc.title)
    expect(meta(doc, 'og:description')).toBe(description)
    expect(meta(doc, 'twitter:description')).toBe(description)
    expect(meta(doc, 'twitter:image')).toBe(meta(doc, 'og:image'))
  })
})

describe('share images', () => {
  it.each(paths)('%s: og:image is a 1200x630 PNG that ships in the build', (p) => {
    const url = new URL(meta(page(p), 'og:image') ?? '')
    expect(url.origin).toBe('https://jayed.studio')
    const file = join(DIST, url.pathname)
    expect(existsSync(file)).toBe(true)
    const png = readFileSync(file)
    expect(png.subarray(1, 4).toString()).toBe('PNG')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
  })

  it('every post has its own share image, also used by its BlogPosting', () => {
    for (const p of paths.filter((x) => x.startsWith('/blogs/'))) {
      const doc = page(p)
      const own = `https://jayed.studio/og/blog/${p.split('/')[2]}.png`
      expect([p, meta(doc, 'og:image')]).toEqual([p, own])
      expect([p, jsonLd(doc).find((s) => s['@type'] === 'BlogPosting')?.image]).toEqual([p, own])
    }
  })
})

describe('Organization schema', () => {
  const orgs = (p: string) => jsonLd(page(p)).filter((s) => s['@type'] === 'Organization')

  it.each(paths)('%s has exactly one Organization', (p) => {
    expect(orgs(p).length).toBe(1)
  })

  it('has an @id, a logo that exists, no self-served rating and only verified profiles', () => {
    const [org] = orgs('/')
    expect(org['@id']).toBe('https://jayed.studio/#organization')
    expect(org.aggregateRating).toBeUndefined()
    expect(org.logo.url).toBe('https://jayed.studio/logo512.png')
    expect(existsSync(join(DIST, 'logo512.png'))).toBe(true)
    expect(org.sameAs).toEqual(['https://www.linkedin.com/company/jayedstudio'])
  })
})

describe('blog posts', () => {
  const posts = paths.filter((p) => p.startsWith('/blogs/'))
  const article = (p: string) => jsonLd(page(p)).find((s) => s['@type'] === 'BlogPosting')

  it('use ISO 8601 dates in the schema and the article meta', () => {
    expect(article('/blogs/building-for-the-gulf')?.datePublished).toBe('2026-01')
    expect(article('/blogs/local-seo-bible-2026')?.datePublished).toBe('2026-04')
    expect(meta(page('/blogs/local-seo-bible-2026'), 'article:published_time')).toBe('2026-04')
    for (const p of posts) expect([p, article(p)?.datePublished]).toEqual([p, expect.stringMatching(/^\d{4}-\d{2}$/)])
  })

  it('describe each post in the schema with the same text as the meta description', () => {
    for (const p of posts) {
      const doc = page(p)
      expect([p, article(p)?.description]).toEqual([p, meta(doc, 'description')])
    }
  })

  it('credit the studio by @id with the real logo', () => {
    const a = article('/blogs/building-for-the-gulf')
    expect(a?.author['@id']).toBe('https://jayed.studio/#organization')
    expect(a?.publisher['@id']).toBe('https://jayed.studio/#organization')
    expect(a?.publisher.logo.url).toBe('https://jayed.studio/logo512.png')
  })
})

describe('city schema', () => {
  const schema = (slug: string, type: string) => jsonLd(page(`/cities/${slug}`)).find((s) => s['@type'] === type)

  it('describes a Service in the Gulf and the studio itself in Cairo, never a LocalBusiness', () => {
    expect(paths.flatMap((p) => jsonLd(page(p)).map((s) => s['@type']))).not.toContain('LocalBusiness')
    for (const [slug, city] of [['dubai', 'Dubai'], ['riyadh', 'Riyadh'], ['kuwait', 'Kuwait'], ['qatar', 'Doha']]) {
      const service = schema(slug, 'Service')
      expect([slug, service?.provider['@id'], service?.areaServed.name]).toEqual([slug, 'https://jayed.studio/#organization', city])
    }
    expect(schema('cairo', 'ProfessionalService')?.parentOrganization['@id']).toBe('https://jayed.studio/#organization')
  })
})

describe('breadcrumbs', () => {
  it.each(paths.filter((p) => /^\/(projects|blogs)\/./.test(p)))('%s: Home > section > page', (p) => {
    const doc = page(p)
    const list = jsonLd(doc).find((s) => s['@type'] === 'BreadcrumbList')
    expect(list?.itemListElement.map((i: { item: string }) => i.item)).toEqual([
      'https://jayed.studio/',
      `https://jayed.studio/${p.split('/')[1]}`,
      doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    ])
  })
})

describe('titles and descriptions', () => {
  it.each(paths)('%s: title 30-60 chars ending in the brand, description 1-160 chars', (p) => {
    const doc = page(p)
    const description = meta(doc, 'description') ?? ''
    expect(doc.title.length).toBeGreaterThanOrEqual(30)
    expect(doc.title.length).toBeLessThanOrEqual(60)
    expect(doc.title).toMatch(/ \| Jayed Studio$/)
    expect(description.length).toBeGreaterThan(0)
    expect(description.length).toBeLessThanOrEqual(160)
  })
})

describe('city headlines', () => {
  it('give each city page its own H1 that names its city', () => {
    const cities: Record<string, string> = { cairo: 'Cairo', dubai: 'Dubai', riyadh: 'Riyadh', kuwait: 'Kuwait', qatar: 'Doha' }
    const h1s = Object.entries(cities).map(([slug, city]) => {
      const h1 = page(`/cities/${slug}`).querySelector('h1')?.textContent ?? ''
      expect([slug, h1]).toEqual([slug, expect.stringContaining(city)])
      return h1
    })
    expect(new Set(h1s).size).toBe(5)
  })
})

describe('FAQ', () => {
  it.each(['/', '/why-jayde'])('%s shows every FAQPage answer in the HTML, not only in the schema', (p) => {
    const doc = page(p)
    const faq = jsonLd(doc).find((s) => s['@type'] === 'FAQPage')
    expect(faq?.mainEntity.length).toBeGreaterThan(0)
    const body = doc.body.cloneNode(true) as HTMLElement
    body.querySelectorAll('script').forEach((s) => s.remove())
    const text = body.textContent ?? ''
    for (const q of faq?.mainEntity ?? []) expect(text).toContain(q.acceptedAnswer.text)
  })
})

describe('image loading', () => {
  it('home preloads at most 3 images', () => {
    expect(page('/').querySelectorAll('link[rel="preload"][as="image"]').length).toBeLessThanOrEqual(3)
  })

  it('/projects loads the first card image eagerly and the rest lazily', () => {
    const imgs = [...page('/projects').querySelectorAll('main img')]
    expect(imgs[0]?.getAttribute('loading')).not.toBe('lazy')
    expect(imgs.slice(1).every((img) => img.getAttribute('loading') === 'lazy')).toBe(true)
  })
})

describe('sitemap.xml', () => {
  it('lists exactly the canonical URL of every indexable page', () => {
    const xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8')
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort()
    const canonicals = paths
      .map((p) => page(p))
      .filter((doc) => !(meta(doc, 'robots') ?? '').includes('noindex'))
      .map((doc) => doc.querySelector('link[rel="canonical"]')?.getAttribute('href'))
      .sort()
    expect(locs).toEqual(canonicals)
  })
})
