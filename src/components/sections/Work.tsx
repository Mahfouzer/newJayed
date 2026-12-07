import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { FadeIn } from '../ui/FadeIn'
import { useI18n, type T } from '../../lib/i18n'

const PROJECT_ASSETS = [
  { year: '2026', caseSlug: 'emara-designs' as const, image: '/images/work/emara.jpg' },
  { year: '2026', caseSlug: 'samama' as const, image: '/images/work/samama.jpg' },
  { year: '2025', caseSlug: 'quran-tutors' as const, image: '/images/work/quran1.jpg' },
  { year: '2024', caseSlug: 'skmd-dubai-sports-world' as const, image: '/images/work/SKMD1.jpg' },
  { year: '2025', caseSlug: 'datajolt' as const, image: '/images/work/datajolt1.jpg' },
  { year: '2023', caseSlug: 'electric-kiwi' as const, image: '/images/work/electricKiwi.jpg' },
  { year: '2026', caseSlug: 'al-khareeta' as const, image: '/images/work/alkhareeta.jpg' },
  { year: '2025', caseSlug: 'surra' as const, image: '/images/work/surra.jpg' },
] as const

type Project = T['work']['showcase'][number] & (typeof PROJECT_ASSETS)[number]

function mergeShowcase(t: T): Project[] {
  return t.work.showcase.map((row, i) => ({ ...row, ...PROJECT_ASSETS[i] }))
}

function ProjectCard({ project, cta }: { project: Project; cta: string }) {
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: project.caseSlug }}
      className="group block w-[min(760px,82vw)] shrink-0 snap-start no-underline"
    >
      <div className="overflow-hidden rounded-2xl border border-[var(--c-gborder-md)] bg-[var(--c-surface)]">
        <img
          src={project.image}
          alt={project.title}
          className="block aspect-[16/10] w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          width={1600}
          height={1000}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="mt-5 flex flex-col gap-3 px-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h3 className="text-[clamp(1.5rem,2.4vw,2rem)] leading-tight text-[var(--c-hi)]">{project.title}</h3>
          <p className="mt-1 text-sm text-[var(--c-muted)]">{project.desc}</p>
        </div>
        <span className="shrink-0 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--c-hi)] transition-colors group-hover:text-[#C2410C]">
          {cta} ↗
        </span>
      </div>
    </Link>
  )
}

export function Work() {
  const { t, lang } = useI18n()
  const reduced = useReducedMotion()
  const projects = useMemo(() => mergeShowcase(t), [t, lang])

  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [dist, setDist] = useState(0)
  const [desktop, setDesktop] = useState(false)

  // how far the track must slide so the last card ends at the right edge
  useEffect(() => {
    const measure = () => {
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches && !reduced
      setDesktop(isDesktop)
      const el = trackRef.current
      setDist(el && isDesktop ? Math.max(0, el.scrollWidth - window.innerWidth) : 0)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [reduced, projects.length, desktop])

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const rtl = lang === 'ar'
  const x = useTransform(scrollYProgress, [0, 1], [0, rtl ? dist : -dist])

  return (
    <section
      id="work"
      ref={sectionRef}
      className="isolate relative bg-[var(--c-surface)]"
      style={desktop ? { height: `calc(100vh + ${dist}px)` } : undefined}
    >
      <div className={`isolate ${desktop ? 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16' : 'relative section-gap'}`}>
        <FadeIn className="mx-auto mb-10 flex w-full max-w-6xl items-end justify-between px-6">
          <div>
            <p className="mb-3 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--c-muted)]">{t.work.label}</p>
            <h2 className="text-[var(--c-hi)]" style={{ fontSize: 'clamp(2.25rem, 5vw, 4rem)' }}>{t.work.heading}</h2>
          </div>
          <Link to="/projects" className="hidden font-mono text-[12px] uppercase tracking-[0.08em] text-[#C2410C] no-underline hover:text-[#9A3412] md:block">
            {t.work.seeAll}
          </Link>
        </FadeIn>
        <motion.div
          key={lang}
          ref={trackRef}
          style={desktop ? { x } : undefined}
          className={`flex gap-8 px-6 will-change-transform lg:ps-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] ${desktop ? 'w-max' : 'snap-x snap-mandatory scroll-px-6 overflow-x-auto pb-4'}`}
        >
          {projects.map((p) => (
            <ProjectCard key={p.caseSlug} project={p} cta={t.work.exploreCase} />
          ))}
        </motion.div>
      </div>
    </section>
  )
}
