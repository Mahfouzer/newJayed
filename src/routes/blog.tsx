import { PageHero } from '../components/ui/OrangeCard'
import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { FadeIn } from '../components/ui/FadeIn'
import { useI18n } from '../lib/i18n'
import { getPostMetaForLang, hasArPostMeta, postsMeta as posts } from '../lib/posts.meta'

export const Route = createFileRoute('/blog')({
  loader: () => {
    throw redirect({ to: '/blogs' })
  },
})

// bento rhythm: [grid classes, surface]; repeats every 6 posts, grid-flow-dense fills holes
const TILES = [
  ['md:col-span-2 md:row-span-2', 'orange'],
  ['md:col-span-2', 'ink'],
  ['', 'peach'],
  ['', 'paper'],
  ['md:row-span-2', 'paper'],
  ['md:col-span-2', 'peach'],
] as const

const SURFACE = {
  orange: { box: 'bg-[linear-gradient(140deg,#FF7A1A,#E84F03_55%,#B8330A)] text-white border-transparent', meta: 'text-white/75', chip: 'bg-white/20 text-white' },
  ink: { box: 'bg-[#1C1410] text-[#FBEFE6] border-transparent', meta: 'text-[#FBEFE6]/60', chip: 'bg-[#F55E00] text-white' },
  peach: { box: 'bg-[#FFE2CC] text-[#3A1A0B] border-transparent dark:bg-[#2A1A11] dark:text-[#FBEFE6]', meta: 'opacity-60', chip: 'bg-white/70 text-[#C2410C] dark:bg-white/10' },
  paper: { box: 'bg-[var(--c-paper)] text-[var(--c-hi)] border-[var(--c-gborder-md)]', meta: 'text-[var(--c-muted)]', chip: 'bg-[#F55E00]/10 text-[#C2410C]' },
} as const

export function BlogPage() {
  const { t, lang } = useI18n()

  return (
    <main className="min-h-screen bg-[var(--c-bg)]">
      <PageHero label={t.blogPage.label} title={t.blogPage.heading} sub={t.blogPage.sub} />

      <div className="mx-auto max-w-6xl px-6 py-20">
        <FadeIn>
          <div className="grid grid-flow-dense auto-rows-[minmax(220px,auto)] gap-4 md:grid-cols-4">
            {posts.map((post, i) => {
              const meta = getPostMetaForLang(post, lang)
              const [span, kind] = TILES[i % TILES.length]!
              const c = SURFACE[kind]
              const big = span.includes('row-span-2') && span.includes('col-span-2')
              return (
                <Link key={post.slug} to="/blogs/$slug" params={{ slug: post.slug }} className={`group block no-underline ${span}`}>
                  <article
                    dir={lang === 'ar' && hasArPostMeta(post.slug) ? 'rtl' : 'ltr'}
                    className={`relative flex h-full flex-col overflow-hidden rounded-[28px] border p-6 transition-transform duration-300 group-hover:-translate-y-1 md:p-7 ${c.box}`}
                  >
                    <div className="relative flex items-center justify-between gap-3">
                      <span className={`rounded-full px-3 py-1 text-[12px] font-medium ${c.chip}`}>{meta.category}</span>
                      <span className="text-lg transition-transform duration-300 group-hover:rotate-45 rtl:-scale-x-100">↗</span>
                    </div>
                    <div aria-hidden className="flex flex-1 items-center justify-center py-6">
                    <span
                      className={`block select-none leading-none drop-shadow-[0_18px_30px_rgba(71,24,7,0.25)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${big ? 'text-[9rem]' : 'text-[4.5rem]'}`}
                    >
                      {post.coverEmoji}
                    </span>
                    </div>
                    <div className="relative">
                      <h2 className={`mb-2 leading-[1.1] ${big ? 'text-[clamp(1.9rem,3.2vw,2.75rem)]' : 'text-[1.45rem]'}`}>{meta.title}</h2>
                      {(big || span.includes('col-span-2') || span.includes('row-span-2')) && (
                        <p className={`mb-4 text-[15px] leading-relaxed ${c.meta}`}>{meta.subtitle}</p>
                      )}
                      <p className={`m-0 font-mono text-[12px] ${c.meta}`}>{post.date} · {meta.readTime}</p>
                    </div>
                  </article>
                </Link>
              )
            })}
          </div>
        </FadeIn>
      </div>
    </main>
  )
}
