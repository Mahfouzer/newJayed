import { FadeIn } from '../ui/FadeIn'
import { QuoteForm } from '../forms/QuoteForm'
import { useI18n } from '../../lib/i18n'

export function QuoteSection() {
  const { t } = useI18n()
  const q = t.quoteSection
  return (
    <section id="quote" className="isolate relative bg-[var(--tw-sand)] px-3 py-24 md:px-6">
      <div className="mx-auto grid max-w-[1280px] gap-3 lg:grid-cols-[1fr_1.15fr]">
        {/* Sunset card */}
        <FadeIn className="h-full">
          <div className="sunset-card grain relative flex h-full flex-col overflow-hidden rounded-[32px] p-8 md:p-10">
            <p className="relative z-10 mb-5 font-mono text-[14px] uppercase tracking-[0.04em] text-white/90">{q.label}</p>
            <h2 className="relative z-10 mb-5 text-white" style={{ fontSize: 'clamp(2.5rem, 4.5vw, 3.75rem)', lineHeight: 1 }}>
              {q.heading}
            </h2>
            <p className="relative z-10 max-w-md text-[17px] leading-snug text-white/85">{q.sub}</p>
            <ul className="relative z-10 mt-auto flex flex-col items-start gap-2 pt-12">
              {q.trustSignals.map((s) => (
                <li key={s} className="flex items-center gap-2.5 rounded-full bg-[var(--tw-pill)] px-4 py-2 font-mono text-[12px] uppercase tracking-[0.03em] text-[var(--tw-ink)] backdrop-blur-sm">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#F55E00]" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </FadeIn>

        {/* Form card */}
        <FadeIn delay={0.08} className="h-full">
          <div className="h-full rounded-[32px] border border-[var(--c-gborder-md)] bg-[var(--c-bg)] p-6 shadow-[0_30px_80px_-50px_rgba(71,24,7,0.4)] md:p-10">
            <QuoteForm />
            <p className="mt-6 text-center font-[family-name:var(--font-display)] text-lg text-[var(--c-muted)]">{q.formFooter}</p>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
