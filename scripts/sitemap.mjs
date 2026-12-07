// Writes dist/client/sitemap.xml from the canonical link of every prerendered page.
// Runs after `vite build` (package.json "build"); throws, failing the build, when an
// indexable page has no canonical.
// ponytail: no <lastmod>, because posts only record a month; add it when pages carry a real modified date.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, sep } from 'node:path'

const DIST = 'dist/client'
const pages = readdirSync(DIST, { recursive: true }).filter((f) => f === 'index.html' || f.endsWith(`${sep}index.html`))

const locs = new Set()
for (const file of pages) {
  const html = readFileSync(join(DIST, file), 'utf8')
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue
  const loc = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  if (!loc) throw new Error(`sitemap: ${file} is indexable but has no canonical link`)
  locs.add(loc)
}

const urls = [...locs].sort().map((loc) => `  <url><loc>${loc}</loc></url>`).join('\n')
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
)
console.log(`sitemap.xml: ${locs.size} URLs from ${pages.length} pages`)
