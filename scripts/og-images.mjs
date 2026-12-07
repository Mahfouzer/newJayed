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
