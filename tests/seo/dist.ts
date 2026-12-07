import { readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'
// @ts-expect-error jsdom ships no types; @types/jsdom is not worth a dependency for one constructor
import { JSDOM } from 'jsdom'

export const DIST = join(process.cwd(), 'dist/client')

/** URL path of every prerendered page: '/', '/about', '/projects/samama', ... */
export function builtPaths(): string[] {
  return (readdirSync(DIST, { recursive: true }) as string[])
    .filter((f) => f === 'index.html' || f.endsWith(`${sep}index.html`))
    .map((f) => '/' + f.split(sep).slice(0, -1).join('/'))
    .sort()
}

export function page(path: string): Document {
  return new JSDOM(readFileSync(join(DIST, path, 'index.html'), 'utf8')).window.document
}

export function jsonLd(doc: Document): Record<string, any>[] {
  return [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent ?? ''))
}

export function meta(doc: Document, key: string): string | null {
  return doc.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute('content') ?? null
}
