import { PageHero } from '../components/ui/OrangeCard'
import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { useMemo } from 'react'
import { FadeIn } from '../components/ui/FadeIn'
import { useI18n, type T } from '../lib/i18n'

const WORK_SLUGS = [
  'emara-designs',
  'samama',
  'quran-tutors',
  'skmd-dubai-sports-world',
  'datajolt',
  'electric-kiwi',
  'al-khareeta',
  'surra',
] as const

const WORK_IMAGES: (string | null)[] = [
  '/images/emara.jpg',
  '/images/samama.jpg',
  '/images/quran1.jpg',
  '/images/SKMD1.jpg',
  '/images/datajolt1.jpg',
  '/images/electricKiwi.jpg',
  '/images/alkhareeta.jpg',
  '/images/surra.jpg',
]

type WorkRow = T['work']['showcase'][number] & {
  slug: (typeof WORK_SLUGS)[number]
  image: string | null
}

function buildWorkRows(t: T): WorkRow[] {
  return t.work.showcase.map((row, i) => ({
    ...row,
    slug: WORK_SLUGS[i],
    image: WORK_IMAGES[i],
  }))
}

export const Route = createFileRoute('/work')({
  loader: () => {
    throw redirect({ to: '/projects' })
  },
})

export function WorkPage() {
  const { t, lang } = useI18n()
  const projects = useMemo(() => buildWorkRows(t), [t])

  return (
    <main className="min-h-screen bg-[var(--c-bg)] pb-24">
      <PageHero label={t.workPage.label} title={t.workPage.heading} sub={t.workPage.sub} />
      <div className="max-w-6xl mx-auto px-6 pt-20">

        <FadeIn>
          <div className="grid gap-6 md:grid-cols-2">
            {projects.map((project, i) => (
              <Link key={project.slug} to="/projects/$slug" params={{ slug: project.slug }} className="group block no-underline">
                <article
                  className="flex h-full flex-col overflow-hidden rounded-[28px] border border-[var(--c-gborder-md)] bg-[var(--c-paper)] shadow-[0_30px_60px_-45px_rgba(71,24,7,0.45)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#F55E00]/40"
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  lang={lang === 'ar' ? 'ar' : 'en'}
                >
                  {/* image on the brand peach, so cards read as one family */}
                  <div className="relative m-2 overflow-hidden rounded-[22px] bg-[#FFE2CC]">
                    {project.image ? (
                      <img
                        src={project.image.replace(/^\/images\/(\w+)\.(jpg|png)$/, '/images/work/$1.jpg')}
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = project.image! }}
                        alt={project.title}
                        className="block aspect-[16/10] w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                        loading={i === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                      />
                    ) : (
                      <div className="flex aspect-[16/10] items-center justify-center font-arabic text-6xl text-[#F55E00]">چيد</div>
                    )}
                    <span className="absolute start-4 top-4 rounded-full bg-white/90 px-3 py-1 font-mono text-[11px] text-[#7A1F0A]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6 pt-4 md:p-8 md:pt-5">
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-[#F55E00]/10 px-3 py-1 text-[12px] font-medium text-[#C2410C]">{project.industry}</span>
                      <span className="font-mono text-[12px] text-[var(--c-muted)]">{project.client}</span>
                    </div>
                    <h2 className="mb-3 text-[var(--c-hi)] transition-colors group-hover:text-[#C2410C]" style={{ fontSize: 'clamp(1.6rem, 2.4vw, 2rem)', lineHeight: 1.1 }}>
                      {project.title}
                    </h2>
                    <p className="mb-6 text-[15px] leading-relaxed text-[var(--c-body)]">{project.desc}</p>
                    <div className="mt-auto flex items-end justify-between gap-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <span key={tag} className="rounded-full border border-[var(--c-gborder-md)] px-2.5 py-1 font-mono text-[11px] text-[var(--c-muted)]">{tag}</span>
                        ))}
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F55E00] text-white transition-transform duration-300 group-hover:rotate-45 rtl:-scale-x-100">↗</span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="mt-16 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <Link
              to="/quote"
              className="no-underline inline-flex items-center px-6 py-3 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold transition-colors duration-200"
            >
              {t.workPage.startProject}
            </Link>
            <p className="text-sm text-[var(--c-muted)]">{t.workPage.freeQuote}</p>
          </div>
        </FadeIn>
      </div>
    </main>
  )
}
