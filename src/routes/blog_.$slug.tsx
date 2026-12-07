import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { OrangeCard } from '../components/ui/OrangeCard'
import { ArticleSchema } from '../components/seo/ArticleSchema'
import { isoMonth, postSeo } from '../lib/posts.meta'
import { LtrIsolate } from '../components/ui/LtrIsolate'
import type { Lang } from '../lib/i18n'
import { useI18n } from '../lib/i18n'
import {
  getPostBodyForLang,
  getPostMetaForLang,
  hasArPostBody,
  hasArPostMeta,
  posts,
  type Post,
} from '../lib/posts'

export const Route = createFileRoute('/blog_/$slug')({
  loader: ({ params }) => {
    throw redirect({ to: '/blogs/$slug', params: { slug: params.slug } })
  },
})

const proseBodyClasses = `
  prose prose-invert max-w-none
  prose-p:text-[var(--c-body)] prose-p:leading-[1.9] prose-p:text-[1.05rem]
  prose-headings:text-[var(--c-hi)] prose-headings:font-semibold prose-headings:tracking-tight
  prose-h2:text-[1.6rem] prose-h2:mt-14 prose-h2:mb-5
  prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
  prose-hr:border-[var(--c-raised)]
  prose-blockquote:border-l-[#F55E00] prose-blockquote:text-[var(--c-muted)]
  prose-pre:bg-[var(--c-surface)] prose-pre:border prose-pre:border-[var(--c-border)] prose-pre:rounded-xl prose-pre:text-sm prose-pre:overflow-x-auto
  prose-ol:marker:text-[var(--c-muted)]
  prose-a:text-[#F55E00] prose-a:no-underline hover:prose-a:underline
  prose-strong:text-[var(--c-hi)]
`

function HeroBlock({
  post,
  meta,
  lang,
}: {
  post: Post
  meta: ReturnType<typeof getPostMetaForLang>
  lang: Lang
}) {
  const arHero = lang === 'ar' && hasArPostMeta(post.slug)

  /** Latin author line: always LTR so names/dates don’t break inside RTL Arabic hero. */
  const byline = (
    <div
      dir="ltr"
      lang="en"
      className="min-w-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-mono text-white/75"
    >
      <span className="text-white">{post.author}</span>
      <span aria-hidden>·</span>
      <span>{post.date}</span>
      <span aria-hidden>·</span>
      <span>{meta.readTime}</span>
    </div>
  )

  const inner = (
    <>
      <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/20 text-white mb-5">
        {meta.category}
      </span>
      <h1
        className="font-semibold text-white leading-[1.05] mb-4 text-start [text-shadow:0_2px_24px_rgba(120,20,0,0.35)]"
        style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}
      >
        {meta.title}
      </h1>
      <p className="text-white/90 text-lg leading-relaxed mb-7 max-w-2xl text-start">{meta.subtitle}</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-white text-[#C2410C] flex items-center justify-center text-xs font-semibold shrink-0 select-none">
          J
        </div>
        {byline}
      </div>
    </>
  )

  if (arHero) {
    return (
      <div className="w-full max-w-3xl text-start" dir="rtl" lang="ar">
        {inner}
      </div>
    )
  }
  if (lang === 'ar') {
    return (
      <LtrIsolate className="block w-full max-w-3xl text-start">
        {inner}
      </LtrIsolate>
    )
  }
  return (
    <div className="w-full max-w-3xl text-start" dir="ltr" lang="en">
      {inner}
    </div>
  )
}

function RelatedCard({
  p,
  lang,
}: {
  p: Post
  lang: Lang
}) {
  const meta = getPostMetaForLang(p, lang)
  const inner = (
    <>
      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F55E00]/10 text-[#C2410C] mb-3">
        {meta.category}
      </span>
      <h3 className="font-semibold text-[1.35rem] text-[var(--c-hi)] leading-tight group-hover:text-[#C2410C] transition-colors line-clamp-2">
        {meta.title}
      </h3>
      <p className="text-xs text-[var(--c-muted)] font-mono mt-3">
        {p.date} · {meta.readTime}
      </p>
    </>
  )

  if (lang === 'ar' && hasArPostMeta(p.slug)) {
    return (
      <div dir="rtl" lang="ar">
        {inner}
      </div>
    )
  }
  if (lang === 'ar') {
    return <LtrIsolate>{inner}</LtrIsolate>
  }
  return <div>{inner}</div>
}

export function BlogPostPage({ post }: { post: Post }) {
  const { t, lang } = useI18n()
  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 3)
  const meta = getPostMetaForLang(post, lang)
  const bodyHtml = getPostBodyForLang(post, lang)
  const arBodyRtl = lang === 'ar' && hasArPostBody(post.slug)

  return (
    <main className="min-h-screen bg-[var(--c-bg)]">
      <ArticleSchema slug={post.slug} title={post.title} description={postSeo(post).description} datePublished={isoMonth(post.date)} />
      <OrangeCard className="mx-3 mt-3 md:mx-4 md:mt-4">
        <div className="mx-auto flex min-h-[min(68vh,620px)] max-w-6xl flex-col justify-end px-6 pb-14 pt-36">
          <Link
            to="/blogs"
            className="mb-auto inline-flex w-fit items-center gap-2 font-mono text-[12px] text-white/80 no-underline hover:text-white"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
          >
            {t.blogPost.backToJournal}
          </Link>
          <div className="flex items-end justify-between gap-10 pt-12">
            <HeroBlock post={post} meta={meta} lang={lang} />
            <span aria-hidden className="hidden shrink-0 select-none text-[12rem] leading-none drop-shadow-[0_30px_40px_rgba(71,24,7,0.35)] lg:block">
              {post.coverEmoji}
            </span>
          </div>
        </div>
      </OrangeCard>

      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mx-auto py-14">
          {arBodyRtl ? (
            <div
              dir="rtl"
              lang="ar"
              className={proseBodyClasses.trim()}
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
          ) : lang === 'ar' ? (
            <LtrIsolate className={proseBodyClasses.trim()} dangerouslySetInnerHTML={{ __html: bodyHtml }} />
          ) : (
            <div className={proseBodyClasses.trim()} dangerouslySetInnerHTML={{ __html: bodyHtml }} />
          )}

          <div className="relative overflow-hidden rounded-2xl border border-[var(--c-gborder-md)] bg-[var(--c-paper)] p-8 mt-16">
            <p className="font-mono text-[12px] text-[#C2410C] mb-2">{t.blogPost.ctaEyebrow}</p>
            <p className="text-[var(--c-hi)] text-3xl mb-2">{t.blogPost.ctaHeading}</p>
            <p className="text-[var(--c-muted)] text-sm mb-6">{t.blogPost.ctaSub}</p>
            <Link
              to="/quote"
              className="no-underline inline-flex items-center px-6 py-3 rounded-full bg-[#F55E00] hover:bg-[#C2410C] text-white text-sm font-medium transition-colors duration-200"
            >
              {t.blogPost.ctaButton}
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6">
        <div className="h-px bg-gradient-to-r from-transparent via-[var(--c-raised)] to-transparent" />
      </div>

      <div className="max-w-6xl mx-auto px-6 py-14">
        <p className="font-mono text-[12px] text-[var(--c-muted)] mb-6">{t.blogPost.moreFromJournal}</p>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8">
          {related.map((p) => (
            <Link key={p.slug} to="/blogs/$slug" params={{ slug: p.slug }} className="no-underline block group">
              <article className="h-full rounded-[24px] border border-[var(--c-gborder-md)] bg-[var(--c-paper)] p-6 transition-transform duration-300 group-hover:-translate-y-1">
                <RelatedCard p={p} lang={lang} />
              </article>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
