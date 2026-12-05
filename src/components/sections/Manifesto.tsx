import { useRef, useEffect } from 'react'
import { FadeIn } from '../ui/FadeIn'
import { ArabicBackground } from '../ui/ArabicBackground'
import { LtrIsolate } from '../ui/LtrIsolate'
import { X, Check, Volume2 } from 'lucide-react'
import { useI18n } from '../../lib/i18n'

// Hanging sign: punch holes at the top, tilted, swings level on hover
function Sign({ title, items, tilt, good }: { title: string; items: string[]; tilt: string; good?: boolean }) {
  const Icon = good ? Check : X
  return (
    <div className={`${tilt} relative overflow-hidden rounded-2xl border border-[var(--c-gborder-md)] bg-[var(--c-bg)] shadow-[0_30px_60px_-40px_rgba(28,8,6,0.45)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:rotate-0`}>
      <span className={`absolute start-4 top-4 h-4 w-4 rounded-full border ${good ? 'border-white/60 bg-white' : 'border-[var(--c-gborder-hi)]'}`} />
      <span className={`absolute end-4 top-4 h-4 w-4 rounded-full border ${good ? 'border-white/60 bg-white' : 'border-[var(--c-gborder-hi)]'}`} />
      <div className={`px-8 pb-6 pt-10 text-center ${good ? 'bg-[#F55E00]' : ''}`}>
        <h3 className={`text-[clamp(1.9rem,3.2vw,2.6rem)] font-semibold tracking-[-0.03em] ${good ? 'text-white' : 'text-[var(--c-hi)]'}`}>{title}</h3>
      </div>
      <ul className={`space-y-5 px-8 py-8 md:px-12 ${good ? 'bg-[var(--c-surface)]' : ''}`}>
        {items.map((it) => (
          <li key={it} className="flex items-start gap-4 text-[15px] leading-snug text-[var(--c-hi)]">
            <Icon size={18} strokeWidth={2} className={`mt-0.5 shrink-0 ${good ? 'text-[#C2410C]' : 'text-[var(--c-muted)]'}`} />
            <span className={good ? '' : 'text-[var(--c-body)]'}>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Manifesto() {
  const { t, lang } = useI18n()
  const d = t.manifesto.dictionary
  const strikeRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = strikeRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('in-view')
          obs.disconnect()
        }
      },
      { threshold: 0.5 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const dictionaryInner = (
    <div className="relative mx-auto max-w-3xl">
      {/* page stack behind */}
      <div className="absolute inset-0 translate-x-2 translate-y-2 rotate-[1.2deg] rounded-[20px] border border-[var(--c-gborder-md)] bg-[var(--c-bg)]" aria-hidden="true" />
      <article className="relative -rotate-[0.6deg] rounded-[20px] border border-[var(--c-gborder-md)] bg-[var(--c-bg)] px-7 py-8 shadow-[0_40px_80px_-50px_rgba(71,24,7,0.5)] md:px-14 md:py-12">
        <header className="mb-10 flex items-center justify-between border-b border-[var(--c-gborder-md)] pb-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--c-muted)]">
          <span>Jayed · Dictionary of good software</span>
          <span>p. 47</span>
        </header>

        <div className="flex items-end justify-between gap-6">
          <h2 className="text-[var(--c-hi)] leading-[0.9]" style={{ fontSize: 'clamp(3.5rem, 9vw, 6.5rem)' }}>
            {d.headlineLatin}
          </h2>
          <span className="font-arabic text-[#F55E00] leading-[0.7]" style={{ fontSize: 'clamp(5rem, 14vw, 10rem)' }} aria-hidden="true">
            {d.headlineArabicWord}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-[var(--c-gborder-md)] pb-6">
          <span className="inline-flex items-center gap-2 font-mono text-[14px] text-[var(--c-body)]">
            <Volume2 size={16} strokeWidth={1.75} className="text-[#C2410C]" />
            {d.pronunciation}
          </span>
          <span className="font-[family-name:var(--font-display)] text-xl italic text-[#C2410C]">{d.partOfSpeech}</span>
        </div>

        <FadeIn delay={0.15}>
          <div className="mt-8 flex gap-5">
            <span className="font-[family-name:var(--font-display)] text-3xl leading-none text-[#C2410C]">1.</span>
            <p className="font-[family-name:var(--font-display)] text-[clamp(1.35rem,2.4vw,1.75rem)] leading-[1.3] text-[var(--c-hi)]">
              {d.defBefore}
              <span ref={strikeRef} className="strike-animated">{d.defStrike}</span> {d.defAfter}
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={0.25}>
          <div className="mt-10 grid gap-6 border-t border-[var(--c-gborder-md)] pt-6 md:grid-cols-[auto_1fr] md:gap-x-8">
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--c-muted)] md:pt-2">{d.seeAlsoPrefix}</p>
            <div className="flex flex-wrap gap-2">
              {d.seeAlsoTerms.map((term) => (
                <span key={term} className="rounded-full border border-[#F55E00]/30 bg-[#F55E00]/[0.07] px-3.5 py-1.5 text-[14px] text-[var(--c-hi)]">{term}</span>
              ))}
            </div>
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--c-muted)] md:pt-1">{d.antonymLabel}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              {d.antonymTerms.map((term) => (
                <span key={term} className="text-[16px] text-[var(--c-muted)] line-through decoration-[#E8003D] decoration-2">{term}</span>
              ))}
            </div>
          </div>
        </FadeIn>
      </article>
    </div>
  )

  return (
    <section className="isolate section-gap bg-[var(--c-surface)] relative overflow-hidden">
      <ArabicBackground vignetteBg="var(--c-surface)" />

      <div className="relative z-10 max-w-5xl mx-auto px-6">
        <FadeIn className="mb-20">
          {lang === 'ar' ? dictionaryInner : <LtrIsolate>{dictionaryInner}</LtrIsolate>}
        </FadeIn>

        <div className="h-px bg-[var(--c-gborder-md)] mb-16" />

        <FadeIn delay={0.1} className="mb-14 text-center">
          <h2 className="text-[var(--c-hi)]" style={{ fontSize: 'clamp(2.25rem, 5vw, 3.5rem)', lineHeight: 1.05 }}>
            {t.studio.translateHeading}
          </h2>
        </FadeIn>

        <div className="grid gap-8 md:grid-cols-2 md:gap-6">
          <FadeIn delay={0.15}>
            <Sign tilt="-rotate-2" title={t.studio.withoutUs} items={t.manifesto.comparisons.map((r) => r.bad)} />
          </FadeIn>
          <FadeIn delay={0.25}>
            <Sign tilt="rotate-2" title={t.studio.withUs} items={t.manifesto.comparisons.map((r) => r.good)} good />
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
