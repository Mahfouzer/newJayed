# Technical SEO Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the code and hosting findings from the claude-seo audit of 2026-12-06, which scored 54/100. These are action-plan items 2, 3, 5-12 and 23, plus the removal of the client-side hreflang and making the FAQ answers indexable.

**Architecture:**
- Every check runs against the prerendered build in `dist/client/**/index.html`, which is what actually ships. The tests parse those pages with jsdom, which is already installed.
- Head tags come from one helper, `seoHead()` in `src/lib/seo.ts`.
- Page titles and descriptions live in one place, `translations.en.pageMeta` in `src/lib/i18n.tsx`. Both the static `head()` and the client-side `DocumentMetaSync` read from there, so the two can't disagree.
- Behaviour that only exists after hydration (hreflang, the quote form steps) is tested with Playwright against `pnpm dev`.

**Tech Stack:**
- TanStack Start (React 19) with Vite 7, prerendered.
- Vitest 3.2 with jsdom 28.1, and Playwright 1.59.
- Hosting is Hostinger LiteSpeed using `.htaccess`.

**Before you deploy:** the quote form calls `createServerFn`, and static Hostinger has no server for it. Do not deploy this build until Plan 2 (the quote-form backend) lands. Task 16's post-deploy check runs after that deploy.

---

## Conventions

- **`pnpm test:seo`:** builds the site, then runs `tests/seo`. Run it for every build-output test.
- **e2e tests:** start `pnpm dev` (port 3000, or the next free port Vite prints) in another terminal, then run `PLAYWRIGHT_BASE_URL=http://localhost:3000 pnpm test:e2e <spec>`. If Playwright reports a missing browser, run `pnpm exec playwright install chromium`.
- **Commits:** lowercase `type: summary`, no scope and no AI attribution lines. Stage files by name; never use `git add .`.

## File map

| File | Change | Responsibility |
|---|---|---|
| `vitest.config.ts` | create | Test-only config, kept separate from the Start and devtools plugins |
| `tests/seo/dist.ts` | create | Helpers: `DIST`, `builtPaths()`, `page()`, `jsonLd()`, `meta()` |
| `tests/seo/build-output.test.ts` | create | All SEO assertions against `dist/client` |
| `e2e/head-tags.spec.ts` | create | No client-side hreflang |
| `e2e/quote-form-a11y.spec.ts` | create | Quote form step groups and field names |
| `package.json` | modify | `test` skips `tests/seo`; add `test:seo`; `build` runs the sitemap script |
| `src/lib/seo.ts` | create | `SITE_URL`, `DEFAULT_SHARE_IMAGE`, `ORG_ID`, `seoHead()` |
| `src/routes/*.tsx`, `src/routes/cities/*.tsx` | modify | `head: () => seoHead({...})` |
| `src/routes/__root.tsx` | modify | `<html lang dir>`; site-wide meta only |
| `src/lib/posts.meta.ts` | modify | `postSeo()` with the audited overrides; `isoMonth()` |
| `src/routes/work_.$slug.tsx` | modify | `getWorkCaseMeta()` returns `name` and the audited titles |
| `src/lib/i18n.tsx`, `src/lib/translations.ar.ts` | modify | EN `pageMeta` values; city headline with `{city}` |
| `src/components/seo/OrganizationSchema.tsx` | rewrite | `@id`, logo512, verified `sameAs`, no rating |
| `src/components/seo/ArticleSchema.tsx` | rewrite | ISO date, `@id` author and publisher, PNG image |
| `src/components/seo/CitySchema.tsx` | create, replaces `LocalBusinessSchema.tsx` | Service for the Gulf cities, ProfessionalService for Cairo |
| `src/components/seo/BreadcrumbSchema.tsx` | create | BreadcrumbList |
| `src/components/seo/DocumentMetaSync.tsx` | modify | Uses `postSeo`; hreflang removed |
| `src/components/sections/FAQSection.tsx` | modify | Answers always in the DOM |
| `src/components/sections/Work.tsx`, `Testimonials.tsx`, `src/routes/work.tsx` | modify | Image loading |
| `src/components/forms/QuoteForm.tsx` | modify | Labels, autofill, step groups, live regions |
| `scripts/og-images.mjs` | create | Renders the 1200x630 share images into `public/og/` |
| `scripts/sitemap.mjs` | create | Writes `dist/client/sitemap.xml` from the built canonicals |
| `scripts/check-hosting.sh` | create | Post-deploy curl checks |
| `public/.htaccess` | replace | Real 404s, slashless URLs, www to apex, legacy 301s, headers |
| `public/og/` | create (generated) | Share images |
| `public/icon.png`, `public/images/blog/*.svg`, `public/sitemap.xml` | delete | An HTML file named .png, unusable SVG share images, and a stale sitemap |

---

### Task 1: Build-output test harness

**Files:**
- Create: `vitest.config.ts`, `tests/seo/dist.ts`, `tests/seo/build-output.test.ts`
- Modify: `package.json` (scripts)

- [ ] **Step 1: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'

// ponytail: tests need none of the app's Vite plugins (Start, devtools, Tailwind), so they get their own config
export default defineConfig({
  // some SEO tests parse all 48 built pages with jsdom, which takes longer than the 5s default
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30_000 },
})
```

- [ ] **Step 2: Create `tests/seo/dist.ts`**

```ts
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
```

- [ ] **Step 3: Create `tests/seo/build-output.test.ts` with the baseline checks.** These pass today and guard against regressions.

```ts
import { describe, expect, it } from 'vitest'
import { builtPaths, page } from './dist'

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
})
```

- [ ] **Step 4: Update the scripts in `package.json`**

```json
"test": "vitest run --exclude 'tests/seo/**' --passWithNoTests",
"test:seo": "pnpm build && vitest run tests/seo",
```

- [ ] **Step 5: Run the tests**

Run `pnpm test:seo`. Expected: the build succeeds, then 49 tests pass. Then run `pnpm test`. Expected: "No test files found", exit code 0.

- [ ] **Step 6: Commit**

```bash
git add vitest.config.ts tests/seo/dist.ts tests/seo/build-output.test.ts package.json
git commit -m "test: check SEO tags in the prerendered build"
```

---

### Task 2: Render `lang` and `dir` on the server

**Files:** Modify `src/routes/__root.tsx:187`. Test: `tests/seo/build-output.test.ts`.

- [ ] **Step 1: Add the failing test** inside `describe('every prerendered page')`:

```ts
  it.each(paths)('%s declares lang="en" dir="ltr" in the static HTML', (p) => {
    const html = page(p).documentElement
    expect([html.getAttribute('lang'), html.getAttribute('dir')]).toEqual(['en', 'ltr'])
  })
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected: 48 failures, each `expected [ null, null ] to deeply equal [ 'en', 'ltr' ]`.

- [ ] **Step 3: Fix.** In `RootDocument`, replace `<html suppressHydrationWarning>` with:

```tsx
    <html lang="en" dir="ltr" suppressHydrationWarning>
```

Arabic users still get `ar`/`rtl`, set by `ANTI_FLASH_SCRIPT` and by `applyLang` (`src/lib/i18n.tsx:595`). React never re-applies a prop that stays the same, so the toggle keeps working.

- [ ] **Step 4: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass. Then check by hand: in `pnpm dev`, switch to Arabic and confirm that `<html>` shows `lang="ar" dir="rtl"`.

- [ ] **Step 5: Commit**

```bash
git add src/routes/__root.tsx tests/seo/build-output.test.ts
git commit -m "fix: render lang and dir on the html element"
```

---

### Task 3: One helper for every page's head tags

This fixes:
- `/about` has `og:url` set to the home page.
- `/projects` and `/blogs` inherit the root `twitter:title`.
- City pages have no `twitter:image`.
- Static titles differ from the `pageMeta` titles that `DocumentMetaSync` applies after hydration, for example 'Projects' and 'Work'.

The task also drops the non-standard `description:ar` meta and `keywords`.

**Files:**
- Create: `src/lib/seo.ts`
- Modify:
  - `src/routes/__root.tsx` (head meta)
  - `index.tsx`, `about.tsx`, `projects.tsx`, `blogs.tsx`, `quote.tsx`, `why-jayde.tsx`, `cities/{cairo,dubai,riyadh,kuwait,qatar}.tsx`, `blogs_.$slug.tsx`, `projects_.$slug.tsx`
  - `src/lib/posts.meta.ts`, `src/components/seo/DocumentMetaSync.tsx`

- [ ] **Step 1: Add the failing test.** Change the `./dist` import to `import { builtPaths, meta, page } from './dist'` and append:

```ts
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
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected failures include `/about` (og:url is `https://jayed.studio/`) and `/projects` and `/blogs` (twitter:title is the root title).

- [ ] **Step 3: Create `src/lib/seo.ts`**

```ts
export const SITE_URL = 'https://jayed.studio'
export const DEFAULT_SHARE_IMAGE = `${SITE_URL}/icon.png` // Task 4 replaces this with a real PNG

/** Title, description, canonical, Open Graph and Twitter tags for one page, from one set of inputs. */
export function seoHead({ path, title, description, image = DEFAULT_SHARE_IMAGE, type = 'website' }: {
  path: string
  title: string
  description: string
  image?: string
  type?: 'website' | 'article'
}) {
  const url = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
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
```

- [ ] **Step 4: Add `postSeo` to `src/lib/posts.meta.ts`**, right after `getPostMeta`. Task 9 adds the audited overrides inside this function.

```ts
/** Search title and description for a post. */
export function postSeo(post: PostMeta): { title: string; description: string } {
  return { title: `${post.title} | Jayed Studio`, description: post.subtitle }
}
```

- [ ] **Step 5: Replace each route's whole `head: () => ({ ... }),` property** with the line in this table.
  - **`seoHead` import:** add `import { seoHead } from '../lib/seo'` to each file, or `'../../lib/seo'` in `cities/`.
  - **`translations` import:** `about.tsx`, `quote.tsx` and `why-jayde.tsx` already import from `'../lib/i18n'`, so add `translations` to that import. `index.tsx`, `projects.tsx` and `blogs.tsx` need a new `import { translations } from '../lib/i18n'`, and the city files need `import { translations } from '../../lib/i18n'`.

| File | New `head` |
|---|---|
| `index.tsx` | `head: () => seoHead({ path: '/', ...translations.en.pageMeta.home }),` |
| `about.tsx` | `head: () => seoHead({ path: '/about', ...translations.en.pageMeta.about }),` |
| `projects.tsx` | `head: () => seoHead({ path: '/projects', ...translations.en.pageMeta.work }),` |
| `blogs.tsx` | `head: () => seoHead({ path: '/blogs', ...translations.en.pageMeta.blog }),` |
| `quote.tsx` | `head: () => seoHead({ path: '/quote', ...translations.en.pageMeta.quote }),` |
| `why-jayde.tsx` | `head: () => seoHead({ path: '/why-jayde', ...translations.en.pageMeta.whyJayed }),` |
| `cities/cairo.tsx` | `head: () => seoHead({ path: '/cities/cairo', ...translations.en.pageMeta.cities.cairo }),` |
| `cities/dubai.tsx` | `head: () => seoHead({ path: '/cities/dubai', ...translations.en.pageMeta.cities.dubai }),` |
| `cities/riyadh.tsx` | `head: () => seoHead({ path: '/cities/riyadh', ...translations.en.pageMeta.cities.riyadh }),` |
| `cities/kuwait.tsx` | `head: () => seoHead({ path: '/cities/kuwait', ...translations.en.pageMeta.cities.kuwait }),` |
| `cities/qatar.tsx` | `head: () => seoHead({ path: '/cities/qatar', ...translations.en.pageMeta.cities.qatar }),` |

`projects_.$slug.tsx`:

```ts
  head: ({ params }) => {
    const m = getWorkCaseMeta(params.slug)
    return m ? seoHead({ path: `/projects/${params.slug}`, title: m.title, description: m.description }) : {}
  },
```

`blogs_.$slug.tsx`: add `import { getPostMeta, postSeo } from '../lib/posts.meta'` and `import { SITE_URL, seoHead } from '../lib/seo'`, then:

```ts
  head: ({ params }) => {
    const post = getPostMeta(params.slug)
    if (!post) return {}
    const h = seoHead({ path: `/blogs/${params.slug}`, ...postSeo(post), type: 'article', image: `${SITE_URL}/images/blog/${params.slug}.svg` })
    return { ...h, meta: [...h.meta, { property: 'article:published_time', content: post.date }] }
  },
```

The share image path and the date format stay as they are for now. Task 4 and Task 6 fix them.

- [ ] **Step 6: Slim the root head.** In `src/routes/__root.tsx`, replace the `meta: [...]` array with the site-wide tags only:

```ts
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'robots', content: 'index, follow' },
      { name: 'theme-color', content: '#E86329' },
      { name: 'author', content: 'Jayed Studio' },
      // title, description, canonical, og:* and twitter:* come from seoHead() in each route
      { property: 'og:site_name', content: 'Jayed Studio' },
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:locale:alternate', content: 'ar_SA' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:site', content: '@jayedstudio' },
      { name: 'twitter:creator', content: '@mahfouzer' },
    ],
```

- [ ] **Step 7: Use `postSeo` in `DocumentMetaSync`.** In `src/components/seo/DocumentMetaSync.tsx`, change the import to `import { getPostMeta, postSeo } from '../../lib/posts.meta'` and replace the `blogMatch` block:

```ts
  const blogMatch = p.match(/^\/blogs\/([^/]+)$/)
  if (blogMatch) {
    const post = getPostMeta(blogMatch[1])
    if (!post) return pm.blogUnknown
    const seo = postSeo(post)
    return lang === 'ar' ? { ...seo, title: seo.title.replace(/\s*\|\s*Jayed Studio$/, ' | جيد ستوديو') } : seo
  }
```

- [ ] **Step 8: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass. Then run `rg -n "description:ar|name: 'keywords'" src`. Expected: no output.

- [ ] **Step 9: Commit**

```bash
git add src/lib/seo.ts src/lib/posts.meta.ts src/components/seo/DocumentMetaSync.tsx src/routes tests/seo/build-output.test.ts
git commit -m "refactor: build every page's head tags from one helper"
```

---

### Task 4: Real share images

**Problem:**
- `public/icon.png` is an HTML file.
- 11 of the 29 posts point at SVGs that don't exist, and most platforms don't show SVG previews anyway.
- The blog SVGs aren't used anywhere else; the post cards show `coverEmoji`.

**Files:**
- Create: `scripts/og-images.mjs`, plus the generated `public/og/default.png` and `public/og/blog/<slug>.png`
- Modify: `src/lib/seo.ts`, `src/routes/blogs_.$slug.tsx` (head image), `src/components/seo/ArticleSchema.tsx:29`
- Delete: `public/icon.png`, `public/images/blog/*.svg`
- Test: `tests/seo/build-output.test.ts`

- [ ] **Step 1: Add the failing test.** Make the top of the test file read:

```ts
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DIST, builtPaths, jsonLd, meta, page } from './dist'
```

Then append:

```ts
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
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected:
  - Pages using `icon.png` fail with `expected '!DO' to be 'PNG'` (or `'!do'`; the file is HTML).
  - Posts fail on `existsSync`, or with `expected 'svg' to be 'PNG'`.
  - The per-post check fails on `.svg`.

- [ ] **Step 3: Create `scripts/og-images.mjs`**

```js
// Renders the 1200x630 share images in public/og/: default.png for every page and
// blog/<slug>.png for every post. Post titles come from the BlogPosting JSON-LD in the
// built pages, so build first, then build again to ship the images:
//   pnpm build && node scripts/og-images.mjs && pnpm build
// Re-run after adding a post: the SEO tests fail until its image exists.
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { chromium } from 'playwright'

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const card = (kicker, title) => `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@500&display=block">
<style>
  body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 72px 80px;
    display: flex; flex-direction: column; justify-content: space-between;
    background: #C2410C; color: #fff; font-family: Geist, system-ui, sans-serif; }
  p { margin: 0; font-size: 28px; opacity: 0.85; }
  h1 { margin: 0; font-size: 68px; line-height: 1.08; font-weight: 500; letter-spacing: -0.02em;
    display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
</style></head><body><p>${esc(kicker)}</p><h1>${esc(title)}</h1><p>jayed.studio</p></body></html>`

const BLOGS = 'dist/client/blogs'
const posts = readdirSync(BLOGS, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map(({ name }) => {
    const html = readFileSync(`${BLOGS}/${name}/index.html`, 'utf8')
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]))
    const post = blocks.find((b) => b['@type'] === 'BlogPosting')
    if (!post) throw new Error(`${name}: no BlogPosting JSON-LD in the built page`)
    return { slug: name, title: post.headline }
  })

mkdirSync('public/og/blog', { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
async function shoot(html, path) {
  await page.setContent(html, { waitUntil: 'networkidle' })
  await page.evaluate(async () => { await document.fonts.ready })
  await page.screenshot({ path })
}
await shoot(card('Jayed Studio', 'Websites, mobile apps and e-commerce for SMEs in Egypt and the Gulf'), 'public/og/default.png')
for (const { slug, title } of posts) await shoot(card('Jayed Studio · Blog', title), `public/og/blog/${slug}.png`)
await browser.close()
console.log(`og images: default + ${posts.length} posts`)
```

White on `#C2410C` has a 5.2:1 contrast ratio. Without network the card falls back to `system-ui`.

- [ ] **Step 4: Point the code at the new images**
  - `src/lib/seo.ts`: `export const DEFAULT_SHARE_IMAGE = `${SITE_URL}/og/default.png``
  - `src/routes/blogs_.$slug.tsx`, in `head`: `image: `${SITE_URL}/og/blog/${params.slug}.png``
  - `src/components/seo/ArticleSchema.tsx:29`: `image: `https://jayed.studio/og/blog/${slug}.png`,` (Task 6 rewrites this file and keeps the same URL)

- [ ] **Step 5: Generate the images.** Run `pnpm build && node scripts/og-images.mjs`. Expected last line: `og images: default + 29 posts`. Open `public/og/default.png` and `public/og/blog/gulf-digital-transformation-business-opportunity.png` (the longest title). Check for white text on orange with the title not cut off mid-line.

- [ ] **Step 6: Delete the files that are no longer used.** Run `git rm -q public/icon.png public/images/blog/*.svg`, then `rg -n "icon\.png|images/blog" src public`. Expected: no output.

- [ ] **Step 7: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass.

- [ ] **Step 8: Commit.** The deletions are already staged.

```bash
git add scripts/og-images.mjs public/og src/lib/seo.ts 'src/routes/blogs_.$slug.tsx' src/components/seo/ArticleSchema.tsx tests/seo/build-output.test.ts
git commit -m "feat: real 1200x630 share images for pages and posts"
```

---

### Task 5: Organization schema

**Files:**
- Modify: `src/lib/seo.ts`, `src/components/seo/OrganizationSchema.tsx` (rewrite), `src/routes/about.tsx:5,86`
- Test: `tests/seo/build-output.test.ts`

- [ ] **Step 1: Add the failing test**

```ts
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
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected: `/about` fails with `expected 2 to be 1`, and the second test fails on `@id`.

- [ ] **Step 3: Add the organization id to `src/lib/seo.ts`**, below `SITE_URL`:

```ts
export const ORG_ID = `${SITE_URL}/#organization`
```

- [ ] **Step 4: Replace all of `src/components/seo/OrganizationSchema.tsx`**

```tsx
import { ORG_ID, SITE_URL } from '../../lib/seo'

export function OrganizationSchema() {
  const schema = {
    '@context': 'https://schema.org',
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

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}
```

- [ ] **Step 5: Remove the duplicate on `/about`.** In `src/routes/about.tsx`, delete line 5 (`import { OrganizationSchema } from '../components/seo/OrganizationSchema'`) and line 86 (`<OrganizationSchema />`). The root layout already renders it on every page.

- [ ] **Step 6: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add src/lib/seo.ts src/components/seo/OrganizationSchema.tsx src/routes/about.tsx tests/seo/build-output.test.ts
git commit -m "fix: organization schema with a real logo and verified profiles only"
```

---

### Task 6: ISO 8601 post dates

The action plan suggests a new ISO `published` field on `PostMeta`. Instead, this task derives the ISO value from each post's existing `date`, using `isoMonth`. That gives the same information without editing 29 posts, and the prerender fails if a date can't be parsed.

**Files:**
- Modify:
  - `src/lib/posts.meta.ts` (`isoMonth`)
  - `src/components/seo/ArticleSchema.tsx` (rewrite)
  - `src/routes/blog_.$slug.tsx:148`
  - `src/routes/blogs_.$slug.tsx` (head)
- Test: `tests/seo/build-output.test.ts`

- [ ] **Step 1: Add the failing test**

```ts
describe('blog posts', () => {
  const posts = paths.filter((p) => p.startsWith('/blogs/'))
  const article = (p: string) => jsonLd(page(p)).find((s) => s['@type'] === 'BlogPosting')

  it('use ISO 8601 dates in the schema and the article meta', () => {
    expect(article('/blogs/building-for-the-gulf')?.datePublished).toBe('2026-01')
    expect(article('/blogs/local-seo-bible-2026')?.datePublished).toBe('2026-04')
    expect(meta(page('/blogs/local-seo-bible-2026'), 'article:published_time')).toBe('2026-04')
    for (const p of posts) expect([p, article(p)?.datePublished]).toEqual([p, expect.stringMatching(/^\d{4}-\d{2}$/)])
  })

  it('credit the studio by @id with the real logo', () => {
    const a = article('/blogs/building-for-the-gulf')
    expect(a?.author['@id']).toBe('https://jayed.studio/#organization')
    expect(a?.publisher['@id']).toBe('https://jayed.studio/#organization')
    expect(a?.publisher.logo.url).toBe('https://jayed.studio/logo512.png')
  })
})
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected: `expected 'January 2026' to be '2026-01'`.

- [ ] **Step 3: Add `isoMonth` to `src/lib/posts.meta.ts`**, right after `getPostMeta`:

```ts
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/**
 * 'April 2026' -> '2026-04': ISO 8601 at month precision, because posts only record a month.
 * Throws on any other format so the prerender fails loudly. (`new Date()` is avoided because
 * the timezone shift can turn 1 April into 31 March.)
 */
export function isoMonth(date: string): string {
  const [month, year] = date.split(' ')
  const m = MONTHS.indexOf(month) + 1
  if (!m || !/^\d{4}$/.test(year ?? '')) throw new Error(`Unrecognised post date "${date}"`)
  return `${year}-${String(m).padStart(2, '0')}`
}
```

- [ ] **Step 4: Replace all of `src/components/seo/ArticleSchema.tsx`**

```tsx
import { ORG_ID, SITE_URL } from '../../lib/seo'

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
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#post`,
    headline: title,
    description,
    datePublished,
    author: studio,
    publisher: { ...studio, logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo512.png` } },
    image: `${SITE_URL}/og/blog/${slug}.png`,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}
```

- [ ] **Step 5: Pass ISO dates at both call sites**
  - `src/routes/blog_.$slug.tsx`: add `import { isoMonth } from '../lib/posts.meta'`, and change line 148 to:

    ```tsx
          <ArticleSchema slug={post.slug} title={post.title} description={post.subtitle} datePublished={isoMonth(post.date)} />
    ```

  - `src/routes/blogs_.$slug.tsx`: add `isoMonth` to the `../lib/posts.meta` import, and change the extra meta to `{ property: 'article:published_time', content: isoMonth(post.date) }`.

- [ ] **Step 6: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add src/lib/posts.meta.ts src/components/seo/ArticleSchema.tsx 'src/routes/blog_.$slug.tsx' 'src/routes/blogs_.$slug.tsx' tests/seo/build-output.test.ts
git commit -m "fix: ISO 8601 post dates in the schema and article meta"
```

---

### Task 7: City schema

LocalBusiness on the Gulf pages claims a local business in cities where the studio has no office.

**Files:**
- Create: `src/components/seo/CitySchema.tsx`
- Modify: `src/components/pages/CityPage.tsx:8,22`
- Delete: `src/components/seo/LocalBusinessSchema.tsx`
- Test: `tests/seo/build-output.test.ts`

- [ ] **Step 1: Add the failing test**

```ts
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
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected: `expected [...] not to include 'LocalBusiness'`.

- [ ] **Step 3: Create `src/components/seo/CitySchema.tsx`**

```tsx
import { ORG_ID, SITE_URL } from '../../lib/seo'

/** Gulf city pages describe a Service the studio provides there; Cairo, where the studio is, describes the studio itself. */
export function CitySchema({ city, country, slug }: { city: string; country: string; slug: string }) {
  const url = `${SITE_URL}/cities/${slug}`
  const areaServed = { '@type': 'City', name: city, containedInPlace: { '@type': 'Country', name: country } }
  const schema =
    slug === 'cairo'
      ? {
          '@context': 'https://schema.org',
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
          '@context': 'https://schema.org',
          '@type': 'Service',
          '@id': `${url}#service`,
          serviceType: 'Custom web and mobile app development',
          name: `Web and mobile app development in ${city}`,
          url,
          provider: { '@id': ORG_ID },
          areaServed,
        }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}
```

- [ ] **Step 4: Use it in `src/components/pages/CityPage.tsx`.** Replace line 8 with `import { CitySchema } from '../seo/CitySchema'`, and line 22 with:

```tsx
      <CitySchema city={city} country={country} slug={slug} />
```

- [ ] **Step 5: Delete the old component.** Run `git rm -q src/components/seo/LocalBusinessSchema.tsx`, then `rg -n LocalBusiness src`. Expected: no output.

- [ ] **Step 6: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add src/components/seo/CitySchema.tsx src/components/pages/CityPage.tsx tests/seo/build-output.test.ts
git commit -m "fix: describe city pages as a service, not a local business"
```

---

### Task 8: Breadcrumb schema on case studies and posts

**Files:**
- Create: `src/components/seo/BreadcrumbSchema.tsx`
- Modify:
  - `src/routes/work_.$slug.tsx` (`getWorkCaseMeta`, ~line 326)
  - `src/routes/projects_.$slug.tsx` (component)
  - `src/routes/blogs_.$slug.tsx` (component)
- Test: `tests/seo/build-output.test.ts`

- [ ] **Step 1: Add the failing test**

```ts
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
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected: 37 failures (8 case studies and 29 posts), each `expected undefined to deeply equal [...]`.

- [ ] **Step 3: Create `src/components/seo/BreadcrumbSchema.tsx`**

```tsx
import { SITE_URL } from '../../lib/seo'

/** BreadcrumbList from ordered { name, path } pairs, e.g. Home > Projects > Samama. */
export function BreadcrumbSchema({ items }: { items: { name: string; path: string }[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`,
    })),
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}
```

- [ ] **Step 4: Return the project's plain name from `getWorkCaseMeta`** in `src/routes/work_.$slug.tsx`. Keep the doc comment above it:

```ts
export function getWorkCaseMeta(slug: string): { name: string; title: string; description: string } | null {
  const project = projects[slug as keyof typeof projects]
  if (!project) return null
  return {
    name: project.title,
    title: `${project.title} | Jayed Studio`,
    description: project.tagline,
  }
}
```

- [ ] **Step 5: Render the breadcrumbs in the two thin route components**
  - **`src/routes/projects_.$slug.tsx`:** add `import { BreadcrumbSchema } from '../components/seo/BreadcrumbSchema'`, and replace `ProjectDetailPage` with:

    ```tsx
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
    ```

  - **`src/routes/blogs_.$slug.tsx`:** add the same import, and replace `BlogPostDetail` with:

    ```tsx
    function BlogPostDetail() {
      const post = Route.useLoaderData() as Post
      return (
        <>
          <BreadcrumbSchema items={[{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blogs' }, { name: post.title, path: `/blogs/${post.slug}` }]} />
          <BlogPostPage post={post} />
        </>
      )
    }
    ```

- [ ] **Step 6: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add src/components/seo/BreadcrumbSchema.tsx 'src/routes/work_.$slug.tsx' 'src/routes/projects_.$slug.tsx' 'src/routes/blogs_.$slug.tsx' tests/seo/build-output.test.ts
git commit -m "feat: breadcrumb schema on case studies and posts"
```

---

### Task 9: Apply the audited titles and descriptions

All 34 rows of the audit sheet (`fixes/04-titles-and-descriptions.csv`) are below, copied exactly:
- 3 core pages and 5 cities, in `pageMeta`
- 18 posts, in `POST_SEO`
- 8 case studies, in `SEO_TITLES`

The rules: titles 30-60 characters ending in ` | Jayed Studio`, descriptions up to 160 characters. Facts in the city descriptions (timelines, the SKMD project, "Arabic-first") were checked against the site copy on 2026-12-06.

**Files:**
- Modify:
  - `src/lib/i18n.tsx` (EN `pageMeta`, lines 512-578)
  - `src/lib/posts.meta.ts` (`postSeo`)
  - `src/routes/work_.$slug.tsx` (`getWorkCaseMeta`)
- Test: `tests/seo/build-output.test.ts`

- [ ] **Step 1: Add the failing test**

```ts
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
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected failures:
  - `/projects` and `/blogs` (19 characters)
  - the city pages ending in `| Jayed`
  - 16 post titles over 60
  - 8 case-study titles under 30
  - 8 post descriptions over 160

- [ ] **Step 3: Update the EN `pageMeta` in `src/lib/i18n.tsx`.** Replace the `work`, `about` and `blog` entries and the whole `cities` entry with the values below. Leave `home`, `quote`, `whyJayed`, `workUnknown` and `blogUnknown` unchanged.

```ts
      work: {
        title: 'Our Work: Web, App & E-commerce Projects | Jayed Studio',
        description:
          'Selected software projects delivered for startups and SMEs in Egypt and the Gulf, from e-commerce stores to data dashboards.',
      },
      about: {
        title: 'About Jayed Studio: Egyptian Software Studio | Jayed Studio',
        description:
          'An Egyptian software studio. We build websites, mobile apps, and e-commerce for SMEs across Egypt and the Gulf. Honest pricing. Real timelines.',
      },
      blog: {
        title: 'Software & Gulf Market Blog | Jayed Studio',
        description: 'Notes from a Cairo software studio on AI, web development, SEO and doing business in the Gulf.',
      },
```

```ts
      cities: {
        dubai: {
          title: 'Web & App Development in Dubai | Jayed Studio',
          description:
            'Cairo studio building websites, apps and e-commerce for Dubai SMEs. We built the Dubai Sports World platform for SKMD. Quote in 24 hours.',
        },
        riyadh: {
          title: 'Web & App Development in Riyadh | Jayed Studio',
          description:
            'Websites, mobile apps and e-commerce for Riyadh SMEs from an Arabic-first Cairo studio. Websites take 4–8 weeks. Quote within 24 hours.',
        },
        kuwait: {
          title: 'Web & App Development in Kuwait | Jayed Studio',
          description:
            'Websites, mobile apps and e-commerce for Kuwait SMEs from an Arabic-first Cairo studio. Apps take 10–16 weeks. Quote within 24 hours.',
        },
        qatar: {
          title: 'Web & App Development in Qatar | Jayed Studio',
          description:
            'Websites, mobile apps and e-commerce for Qatar SMEs from an Arabic-first Cairo studio. E-commerce takes 6–12 weeks. Quote within 24 hours.',
        },
        cairo: {
          title: 'Web & App Development in Cairo | Jayed Studio',
          description:
            'Based in Cairo: websites, mobile apps and e-commerce for Egyptian SMEs. Websites 4–8 weeks, apps 10–16 weeks. Quote within 24 hours.',
        },
      },
```

- [ ] **Step 4: Replace `postSeo` in `src/lib/posts.meta.ts`** (added in Task 3) with:

```ts
/**
 * Search titles and descriptions that differ from the on-page copy, from the SEO audit of
 * 2026-12-06: titles 30-60 characters ending in "| Jayed Studio", descriptions up to 160.
 */
const POST_SEO: Record<string, { title?: string; description?: string }> = {
  'local-seo-bible-2026': { title: 'The Local SEO Bible: Ranking Guide for 2026 | Jayed Studio', description: 'A smart, funny, honest guide to actually ranking in local search in 2026: Google Business Profile, reviews, citations, schema and AI search.' },
  'agent-era-quietly-arrived': { title: 'The Agent Era Has Quietly Arrived | Jayed Studio' },
  'ai-model-avalanche-march-2026': { title: 'The AI Model Avalanche Is Real | Jayed Studio' },
  'ai-politics-problem': { title: 'AI Has a Politics Problem | Jayed Studio', description: '$100 million in midterm lobbying, a cyberattack on the EU and Meta liability verdicts. The AI industry is running out of runway.' },
  'ai-race-infrastructure-not-models': { description: 'SoftBank lined up $40 billion for OpenAI and Mistral raised $830M for chips and data centers. The AI race has moved to infrastructure.' },
  'apple-google-siri-gemini': { title: "Apple and Google's Siri-Gemini Deal | Jayed Studio" },
  'building-for-the-gulf': { title: 'What Western Agencies Get Wrong in the Gulf | Jayed Studio' },
  'ctv-streaming-performance-channels-2026': { title: 'Streaming and CTV Are Performance Channels | Jayed Studio' },
  'google-ads-losing-manual-control': { title: 'Google Took Control of Your Paid Campaigns | Jayed Studio' },
  'gulf-compute-diplomacy-data-centers': { title: 'How the Gulf Turned Energy Into Compute | Jayed Studio', description: "Stargate UAE, Saudi Arabia's 6GW data center pipeline and Abu Dhabi's orbital data center pilot are rewriting how influence works." },
  'gulf-data-sovereignty-hyperscalers': { title: 'The Gulf Wants Its Own Stack | Jayed Studio' },
  'gulf-digital-transformation-business-opportunity': { title: 'Gulf Tech Is Now a Business Opportunity | Jayed Studio', description: "Abu Dhabi's Hub71, Riyadh's Digital City and Dubai's tech zones are built and funded. Now the region needs products, builders and operators." },
  'linkedin-seo-channel-2026': { title: "LinkedIn Is One of 2026's Top SEO Channels | Jayed Studio", description: "AI systems mine LinkedIn for credible, current answers, especially in B2B. If your team isn't publishing there, you're invisible to buyers." },
  'saudi-arabia-year-of-ai-2026': { title: 'Saudi Arabia Declared 2026 the Year of AI | Jayed Studio', description: "The Kingdom has built the world's largest government data center, trained over 11,000 AI specialists and committed $20 billion to infrastructure." },
  'seo-dying-ai-overviews-data': { title: 'SEO Is Dying (Again). The Numbers Back It Up | Jayed Studio', description: "Google's AI Mode just hit 75 million daily users and organic click-through rates have collapsed. Your traffic is no longer guaranteed." },
  'verification-converts-not-visibility': { title: "Visibility Doesn't Convert. Verification Does | Jayed Studio", description: "Media mentions, authority backlinks and certifications now influence conversion rates. If you can't be verified, you can't be trusted." },
  'net-11-php-86-boring-upgrades': { title: '.NET 11 and PHP 8.6: The Boring Upgrades | Jayed Studio' },
  'ai-costs-and-your-budget': { title: 'AI Is Getting Priced: Plan Your Budget | Jayed Studio' },
}

/** Search title and description for a post: the audited override when there is one, otherwise title + brand and subtitle. */
export function postSeo(post: PostMeta): { title: string; description: string } {
  const o = POST_SEO[post.slug] ?? {}
  return { title: o.title ?? `${post.title} | Jayed Studio`, description: o.description ?? post.subtitle }
}
```

- [ ] **Step 5: Replace `getWorkCaseMeta` in `src/routes/work_.$slug.tsx`** (from Task 8). Keep the doc comment above it. Case-study descriptions stay as their taglines.

```ts
/** Search titles from the SEO audit of 2026-12-06 (30-60 characters). */
const SEO_TITLES: Record<string, string> = {
  'samama': 'Samama: E-commerce Launch Case Study | Jayed Studio',
  'surra': 'Surra: The App We Advised Against Building | Jayed Studio',
  'datajolt': 'Datajolt: SQL Dashboard Case Study | Jayed Studio',
  'electric-kiwi': 'Electric Kiwi: Energy Insight Components | Jayed Studio',
  'emara-designs': 'Emara Designs: Website, ERP/CRM and App | Jayed Studio',
  'quran-tutors': 'Quran Tutors: Student-Scholar Platform | Jayed Studio',
  'skmd-dubai-sports-world': 'SKMD Dubai Sports World: Event Platform | Jayed Studio',
  'al-khareeta': '3al El Khareeta: Local SEO for Egypt | Jayed Studio',
}

export function getWorkCaseMeta(slug: string): { name: string; title: string; description: string } | null {
  const project = projects[slug as keyof typeof projects]
  if (!project) return null
  return {
    name: project.title,
    title: SEO_TITLES[slug] ?? `${project.title} | Jayed Studio`,
    description: project.tagline,
  }
}
```

- [ ] **Step 6: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass. The `head tags` test from Task 3 still passes, because `DocumentMetaSync` and `head()` read the same values.

- [ ] **Step 7: Commit**

```bash
git add src/lib/i18n.tsx src/lib/posts.meta.ts 'src/routes/work_.$slug.tsx' tests/seo/build-output.test.ts
git commit -m "feat: apply the audited titles and descriptions"
```

---

### Task 10: Five distinct city headlines

All five city pages currently share the H1 "We build software that does the job." and compete with the home page.

**Files:**
- Modify: `src/lib/i18n.tsx:413`, `src/lib/translations.ar.ts:411`, `src/components/pages/CityPage.tsx:26`
- Test: `tests/seo/build-output.test.ts`

- [ ] **Step 1: Add the failing test**

```ts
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
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected: `expected [ 'cairo', 'We build software that does the job.' ] to deeply equal [ 'cairo', StringContaining "Cairo" ]`.

- [ ] **Step 3: Put `{city}` in both headlines and fill it in**
  - `src/lib/i18n.tsx:413`: `heroHeadline: 'We build websites and apps for {city} businesses.',`
  - `src/lib/translations.ar.ts:411`: `heroHeadline: 'نبني مواقع وتطبيقات للشركات في {city}.',`
  - `src/components/pages/CityPage.tsx:26`: `title={t.cityPage.heroHeadline.replace('{city}', city)}`

- [ ] **Step 4: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass. Then check in `pnpm dev` that `/cities/qatar` reads "We build websites and apps for Doha businesses.", and still renders in Arabic.

- [ ] **Step 5: Commit**

```bash
git add src/lib/i18n.tsx src/lib/translations.ar.ts src/components/pages/CityPage.tsx tests/seo/build-output.test.ts
git commit -m "fix: give each city page its own headline"
```

---

### Task 11: Remove the client-side hreflang

`DocumentMetaSync` injects hreflang links for `en`, `ar` and `x-default`, all pointing at the same URL. That contradicts itself, and it only exists after JavaScript runs. The audit says to remove it until Plan 4 publishes `/ar/` pages.

**Files:**
- Create: `e2e/head-tags.spec.ts`
- Modify: `src/components/seo/DocumentMetaSync.tsx`

- [ ] **Step 1: Write the failing e2e test.** Create `e2e/head-tags.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test('no client-side hreflang until real /ar/ pages exist', async ({ page }) => {
  await page.goto('/about')
  // ponytail: the dev server never goes network-idle; 3s is ample for hydration and DocumentMetaSync's effect
  await page.waitForTimeout(3000)
  await expect(page.locator('link[hreflang]')).toHaveCount(0)
})
```

- [ ] **Step 2: Run the test to see it fail.** With `pnpm dev` running, run `PLAYWRIGHT_BASE_URL=http://localhost:3000 pnpm test:e2e e2e/head-tags.spec.ts`. Expected: FAIL, `Expected: 0 Received: 3`.

- [ ] **Step 3: Delete the hreflang code** from `src/components/seo/DocumentMetaSync.tsx`:
  - `const SITE_ORIGIN = 'https://jayed.studio'`
  - `canonicalPageUrl`, with its doc comment
  - `upsertHreflangLink`, with its doc comment

  The component then reads:

```tsx
export function DocumentMetaSync() {
  const { lang, t } = useI18n()
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  useEffect(() => {
    const { title, description } = resolveDocumentMeta(pathname, lang, t)
    document.title = title
    upsertMeta('name', 'description', description)
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:locale', lang === 'ar' ? 'ar_SA' : 'en_US')
    upsertMeta('property', 'og:locale:alternate', lang === 'ar' ? 'en_US' : 'ar_SA')
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
  }, [pathname, lang, t])

  return null
}
```

- [ ] **Step 4: Run the test to see it pass.** Run the same command. Expected: 1 passed. Then run `rg -n hreflang src`. Expected: no output.

- [ ] **Step 5: Commit**

```bash
git add src/components/seo/DocumentMetaSync.tsx e2e/head-tags.spec.ts
git commit -m "fix: drop client-side hreflang until Arabic pages have URLs"
```

---

### Task 12: Make the FAQ answers indexable

The accordion unmounts closed answers, so 4 of the 5 answers are missing from the static HTML.

**Files:**
- Modify: `src/components/sections/FAQSection.tsx:2,68-80`
- Test: `tests/seo/build-output.test.ts`

- [ ] **Step 1: Add the failing test**

```ts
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
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected: both pages fail on the second answer, with `expected '...' to contain '...'`.

- [ ] **Step 3: Always render the answer.** Change line 2 to `import { motion } from 'framer-motion'`. Then replace the whole `<AnimatePresence initial={false}> ... </AnimatePresence>` block (lines 68-80) with:

```tsx
                  {/* ponytail: answers stay in the DOM so crawlers can read them; grid rows animate the height */}
                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                  >
                    <div className="overflow-hidden" inert={!isOpen}>
                      <p className="max-w-2xl pb-7 ps-[calc(13px*2+1.25rem)] text-[16px] leading-relaxed text-[var(--c-body)] md:ps-[calc(13px*2+2rem)]">{faq.a}</p>
                    </div>
                  </div>
```

`inert` keeps closed answers out of the tab order and the accessibility tree.

- [ ] **Step 4: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass. Then check in `pnpm dev`:
  - Clicking a question opens and closes it smoothly.
  - Tab skips closed answers.
  - With "Reduce motion" turned on in the OS, the answer opens instantly.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/FAQSection.tsx tests/seo/build-output.test.ts
git commit -m "fix: keep every FAQ answer in the page so crawlers can read it"
```

---

### Task 13: Image loading

React 19 adds a `<link rel=preload as=image>` for every server-rendered `<img>` that isn't lazy, so the home page preloads 12 images. Meanwhile the image at the top of `/projects` is lazy.

**Files:**
- Modify: `src/components/sections/Work.tsx:32-39`, `src/components/sections/Testimonials.tsx:15`, `src/routes/work.tsx:74`
- Test: `tests/seo/build-output.test.ts`

- [ ] **Step 1: Add the failing test**

```ts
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
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected: `expected 12 to be less than or equal to 3`, and `expected 'lazy' not to be 'lazy'`.

- [ ] **Step 3: Change the loading attributes**
  - **`src/components/sections/Work.tsx`:** add `loading="lazy"` to the `<img>`, next to `decoding="async"`. The carousel is below the fold.
  - **`src/components/sections/Testimonials.tsx:15`:** use `<img src={photo} alt={item.name} loading="lazy" className="h-full w-full object-cover" />`.
  - **`src/routes/work.tsx:74`:** replace `loading="lazy"` with `loading={i === 0 ? 'eager' : 'lazy'}`. `i` is the `projects.map` index.

- [ ] **Step 4: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: all pass. Two preloads remain on `/`, both for the logo above the fold.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/Work.tsx src/components/sections/Testimonials.tsx src/routes/work.tsx tests/seo/build-output.test.ts
git commit -m "perf: lazy-load images below the fold and load the first project card first"
```

---

### Task 14: Quote form accessibility

**Problem:**
- The `<label>`s aren't bound to their inputs, so the fields have no accessible name.
- There are no autofill hints.
- The steps aren't grouped or announced to screen readers.

**Files:**
- Create: `e2e/quote-form-a11y.spec.ts`
- Modify: `src/components/forms/QuoteForm.tsx` (lines 1, ~124-140, ~162, ~258, ~271-282, ~345-395)

- [ ] **Step 1: Write the failing e2e test.** Create `e2e/quote-form-a11y.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

const STEPS = [
  'What are we building?',
  'Where are you right now?',
  "What's your budget range?",
  'When do you need it?',
  'Last step — who are we talking to?',
]

test('quote form steps are labelled groups and contact fields have names and autofill hints', async ({ page }) => {
  await page.goto('/quote')
  for (let i = 0; i < STEPS.length - 1; i++) {
    // retried because a click that lands before hydration does nothing
    await expect(async () => {
      await page.getByRole('group', { name: STEPS[i] }).getByRole('button').first().click({ timeout: 2000 })
      await expect(page.getByRole('group', { name: STEPS[i + 1] })).toBeVisible({ timeout: 2000 })
    }).toPass({ timeout: 20_000 })
  }
  const contact = page.getByRole('group', { name: STEPS[4] })
  await expect(contact.getByLabel('Your name')).toHaveAttribute('autocomplete', 'name')
  await expect(contact.getByLabel('Company')).toHaveAttribute('autocomplete', 'organization')
  await expect(contact.getByLabel('Work email')).toHaveAttribute('autocomplete', 'email')
  await expect(contact.getByLabel('Phone / WhatsApp')).toHaveAttribute('autocomplete', 'tel')
  await expect(contact.getByLabel('Anything else?')).toHaveAttribute('name', 'notes')
})
```

- [ ] **Step 2: Run the test to see it fail.** With `pnpm dev` running, run `PLAYWRIGHT_BASE_URL=http://localhost:3000 pnpm test:e2e e2e/quote-form-a11y.spec.ts`. Expected: `Test timeout of 30000ms exceeded` while waiting for `getByRole('group', { name: 'What are we building?' })`.

- [ ] **Step 3: Bind every label by wrapping its control.** Replace the `Field` component with:

```tsx
function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  // ponytail: wrapping the control in its <label> names it natively, no ids needed
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-medium text-[var(--c-body)]">
        {label}
        {required && <span aria-hidden="true" className="ms-1 text-[#F55E00]">*</span>}
      </span>
      {children}
    </label>
  )
}
```

- [ ] **Step 4: Add `name` and `autoComplete` to the contact fields** in the `state.step === 4` form. Keep the other props:

| Field | Add |
|---|---|
| name input | `name="name" autoComplete="name"` |
| company input | `name="company" autoComplete="organization"` |
| email input | `name="email" autoComplete="email"` |
| phone input | `name="phone" autoComplete="tel"` |
| notes textarea | `name="notes"` |

- [ ] **Step 5: Group and announce the steps**
  - **Line 1:** `import { useId, useReducer, useState } from 'react'`
  - **After `const [error, setError] = useState('')`:** `const questionId = useId()`
  - **The step counter row** (`<div className="mb-3 flex items-center justify-between font-mono ...">`): add `aria-live="polite"`.
  - **The keyed `<motion.div key={state.step} ...>`:** add `role="group" aria-labelledby={questionId}`.
  - **The question `<p className="mb-6 font-[family-name:var(--font-display)] ...">`:** add `id={questionId}`.
  - **The error:** `{error && <p role="alert" className="text-sm text-[#E8003D]">{error}</p>}`

- [ ] **Step 6: Run the test to see it pass.** Run the same command. Expected: 1 passed. Then check by hand: click the "Your name" label and confirm the input gets focus.

- [ ] **Step 7: Commit**

```bash
git add src/components/forms/QuoteForm.tsx e2e/quote-form-a11y.spec.ts
git commit -m "fix: label, autofill and announce the quote form steps"
```

---

### Task 15: Generate the sitemap at build time

`public/sitemap.xml` was written by hand and is stale: it has 38 URLs and misses 10 posts.

**Files:**
- Create: `scripts/sitemap.mjs`
- Modify: `package.json` (`build`)
- Delete: `public/sitemap.xml`
- Test: `tests/seo/build-output.test.ts`

- [ ] **Step 1: Add the failing test**

```ts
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
```

- [ ] **Step 2: Run the test to see it fail.** Run `pnpm test:seo`. Expected: the arrays differ (38 entries against 48).

- [ ] **Step 3: Create `scripts/sitemap.mjs`**

```js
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
```

- [ ] **Step 4: Run it after every build, and delete the hand-written file.** In `package.json`, set `"build": "vite build && node scripts/sitemap.mjs"`. Then run `git rm -q public/sitemap.xml`.

- [ ] **Step 5: Run the tests to see them pass.** Run `pnpm test:seo`. Expected: the build prints `sitemap.xml: 48 URLs from 48 pages`, and all tests pass.

- [ ] **Step 6: Commit.** The deletion is already staged.

```bash
git add scripts/sitemap.mjs package.json tests/seo/build-output.test.ts
git commit -m "build: generate sitemap.xml from the prerendered pages"
```

---

### Task 16: Hosting rules

**Problems on production:**
- An SPA fallback serves the home page with HTTP 200 for every unknown URL (soft 404s).
- Canonical URLs get a trailing-slash 301.
- www returns 200.
- `/work`, `/blog` and `/index.html` return 200.

**Files:**
- Create: `scripts/check-hosting.sh`
- Replace: `public/.htaccess`

- [ ] **Step 1: Write the post-deploy check.** Create `scripts/check-hosting.sh`:

```bash
#!/usr/bin/env bash
# Post-deploy check of the .htaccess rules. Exits 1 on any mismatch.
# Usage: bash scripts/check-hosting.sh [https://jayed.studio]
set -u
BASE=${1:-https://jayed.studio}
HOST=${BASE#https://}
fail=0

check() { # url expected-status [expected-location]
  read -r code loc < <(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 20 "$1")
  if [ "$code" = "$2" ] && [ "${3:-}" = "${loc:-}" ]; then
    echo "PASS $2 $1 ${3:-}"
  else
    echo "FAIL $1: expected $2 ${3:-}, got $code ${loc:-}"
    fail=1
  fi
}

check "https://www.$HOST/about"          301 "$BASE/about"
check "http://$HOST/about"               301 "$BASE/about"
check "$BASE/projects/samama/"           301 "$BASE/projects/samama"
check "$BASE/projects/samama"            200
check "$BASE/index.html"                 301 "$BASE/"
check "$BASE/about/index.html"           301 "$BASE/about"
check "$BASE/work"                       301 "$BASE/projects"
check "$BASE/work/samama"                301 "$BASE/projects/samama"
check "$BASE/blog"                       301 "$BASE/blogs"
check "$BASE/blog/building-for-the-gulf" 301 "$BASE/blogs/building-for-the-gulf"
check "$BASE/no-such-page"               404
check "$BASE/assets/missing.js"          404
check "$BASE/robots.txt"                 200
check "$BASE/sitemap.xml"                200
exit $fail
```

- [ ] **Step 2: Run it against today's production to see it fail.** Run `bash scripts/check-hosting.sh; echo "exit $?"`. Expected: production still serves the April build and its SPA fallback, so most lines FAIL. For example: `www ... got 200`, `/projects/samama got 301 .../samama/`, `/no-such-page got 200`. It ends with `exit 1`. `http://` already PASSES, because Hostinger forces HTTPS.

- [ ] **Step 3: Replace `public/.htaccess` with the corrected file.** This is the audit's `fixes/htaccess.txt` with the duplicated `Options -Indexes` block removed and two comment references updated.

```apache
# =============================================================================
# jayed.studio  .htaccess  -- Hostinger / LiteSpeed
# Upload to public_html/.htaccess together with the dist/client contents.
#
# WHY THE OLD FILE WAS WRONG
#  - "RewriteRule . /index.html [L]" served the HOME page with HTTP 200 for every
#    unknown URL (/anything, /work/x, /blog/x, /assets/x): soft 404s + duplicate
#    content. Every real route is prerendered to <route>/index.html (vite.config.ts
#    prerender.crawlLinks + autoSubfolderIndex; 48 pages in dist/client), so the
#    SPA fallback is no longer needed and is removed. Unknown URLs now get the real
#    404 (ErrorDocument -> /404.html, which carries <meta name="robots" content="noindex">).
#  - The only routes that were NOT prerendered are /work, /work/:slug, /blog,
#    /blog/:slug (src/routes/work.tsx:44, work_.$slug.tsx:337, blog.tsx:9,
#    blog_.$slug.tsx:18). They are client-side redirect() loaders. Crawlers need
#    real 301s, so they are handled here instead.
#  - Apache/LiteSpeed 301s /projects/samama -> /projects/samama/ (directory slash),
#    but canonicals, sitemap and og:url all use NO trailing slash. We make the
#    server agree with the build: slashless is the single canonical form.
#  - www.jayed.studio returned 200 (duplicate host). Now 301 to the apex.
# =============================================================================

# Real 404 for anything that is not a file (also fixes /assets/missing.js = 200)
ErrorDocument 404 /404.html
ErrorDocument 500 /500.html

# Slashless URLs: stop mod_dir from adding "/" itself; we route explicitly below.
# TO CONFIRM on LiteSpeed after upload (see test list at the bottom). If
# "DirectorySlash Off" is ignored, delete this line AND the two "slash" rules and
# instead change canonical/og:url/sitemap to the trailing-slash form in the build.
DirectorySlash Off
DirectoryIndex index.html
# With DirectorySlash Off a slashless request for a folder without index.html
# could list its files, so directory listings are switched off explicitly.
Options -Indexes

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # 1. www -> apex, https, ONE hop (also covers http://www)
  RewriteCond %{HTTP_HOST} ^www\.jayed\.studio$ [NC]
  RewriteRule ^ https://jayed.studio%{REQUEST_URI} [R=301,L]

  # 2. Legacy April-build paths -> new equivalents (permanent).
  #    Slugs are identical. Checked 2026-12-06: all 38 URLs in the live sitemap
  #    exist in the new build. A slug that does not exist gets the real 404.
  RewriteRule ^work/?$              /projects        [R=301,L]
  RewriteRule ^work/(.+?)/?$        /projects/$1     [R=301,L]
  RewriteRule ^blog/?$              /blogs           [R=301,L]
  RewriteRule ^blog/(.+?)/?$        /blogs/$1        [R=301,L]

  # 3. /index.html and /x/index.html -> clean URL
  RewriteCond %{THE_REQUEST} \s/(.*?)index\.html[\s?]
  RewriteRule ^(.*?)/?index\.html$ /$1 [R=301,L,NE]

  # 4. Trailing slash -> none (directories only; "/" itself is untouched)
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^(.+)/$ /$1 [R=301,L]

  # 5. Slashless directory request -> its prerendered index.html (internal, 200)
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteCond %{REQUEST_FILENAME}/index.html -f
  RewriteRule ^(.+)$ /$1/index.html [L]

  # NO SPA fallback: anything else falls through to ErrorDocument 404.
</IfModule>

# --- Security headers (transport_check.py on the live host: all missing) -------
# Hostinger already injects "Content-Security-Policy: upgrade-insecure-requests";
# do NOT add a full CSP here without testing: the root shell has an inline
# anti-flash script (src/routes/__root.tsx:~17) and Google Fonts.
<IfModule mod_headers.c>
  # HSTS: add includeSubDomains/preload only after confirming every subdomain is HTTPS
  Header always set Strict-Transport-Security "max-age=31536000"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"

  # JS and CSS are content-hashed in /assets (the build has no other .js/.css),
  # so they can be cached forever. Images in /public keep their file names when
  # replaced, so they get 7 days. HTML must revalidate so deploys show up.
  <FilesMatch "\.(js|css|woff2?)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\.(png|jpe?g|webp|avif|gif|svg|ico)$">
    Header set Cache-Control "public, max-age=604800"
  </FilesMatch>
  <FilesMatch "\.(html|xml|txt|json)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>

# =============================================================================
# POST-DEPLOY TESTS (curl -sI; expect):
#  https://www.jayed.studio/about              301 -> https://jayed.studio/about
#  http://jayed.studio/about                   301 -> https://jayed.studio/about (1 hop)
#  /projects/samama/                           301 -> /projects/samama
#  /projects/samama                            200 (served from projects/samama/index.html)
#  /index.html , /about/index.html             301 -> / , /about
#  /work  /work/samama  /blog  /blog/<slug>    301 -> /projects, /projects/samama, /blogs, /blogs/<slug>
#  /no-such-page  /assets/missing.js           404 (not 200)
#  /robots.txt /sitemap.xml                    200, and no redirect loop on any URL above
#  Automated: bash scripts/check-hosting.sh
# =============================================================================
```

- [ ] **Step 4: Check that the build ships it.** Run `pnpm build && cmp public/.htaccess dist/client/.htaccess && echo same`. Expected: `same`.

- [ ] **Step 5: Commit**

```bash
git add scripts/check-hosting.sh public/.htaccess
git commit -m "fix: real 404s, slashless canonical URLs and www redirect in .htaccess"
```

- [ ] **Step 6 (after the deploy that follows Plan 2): run the check against production.** Run `bash scripts/check-hosting.sh`. Expected: every line PASSES, with exit 0. If only the two trailing-slash lines fail, LiteSpeed ignored `DirectorySlash Off`. Use the fallback described in the file:
  - Delete `DirectorySlash Off` and rules 4 and 5.
  - Change `seoHead()` so canonical and `og:url` end in `/` (the sitemap follows automatically).

---

## After this plan

- **Plan 2: quote-form backend (the deploy blocker) and mobile conversion.**
  - Resend stays the email provider in every option; what's open is where the code that calls Resend runs: a Node.js app on Hostinger with no code changes, or a PHP endpoint on the static host that calls Resend's API.
  - Mobile conversion: keep the WhatsApp button clear of the cookie toast, and add a compact quote button to the mobile header.
- **Plan 3: content.**
  - `/services/websites`, `/services/mobile-apps`, `/services/ecommerce`
  - `/pricing` with your own price ranges
  - city pages rebuilt with genuinely local content
  - named founder and team bios, with person bylines on posts
  - case studies of 600+ words with verified figures
  - blog hub-and-spoke links from every post to a hub and a commercial page, expanding or merging the ~200-word posts, and citing sources
- **Plan 4:** server-rendered Arabic pages under `/ar/`, with reciprocal hreflang.
- **Plan 5:** performance. Self-host the fonts and load the Arabic font only for Arabic, split out the quote form and the Arabic strings, use LazyMotion, and replace the `opacity:0` reveals.
- **Owner decisions:**
  - the AI-training policy (robots `Content-Signal` and `llms.txt`)
  - whether `instagram.com/jayed.studio` is the official profile (if so, add it to `sameAs` in Task 5's component)
- **Off-site:**
  - verify Google Search Console and Bing Webmaster Tools, and submit `https://jayed.studio/sitemap.xml`
  - create Clutch, GoodFirms and Sortlist profiles and a Cairo Business Profile
  - ask clients for credit links
- **30-day recheck (2027-01-05):**
  - `bash scripts/check-hosting.sh`
  - Rich Results Test on `/`, `/projects/samama` and `/blogs/local-seo-bible-2026`
  - Search Console: 48 URLs processed, no soft 404s
  - PageSpeed mobile on `/` and `/projects/samama`
