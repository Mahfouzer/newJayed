import { createFileRoute } from '@tanstack/react-router'
import { Zap, MessagesSquare, Target, Handshake } from 'lucide-react'
import { QuoteForm } from '../components/forms/QuoteForm'
import { OrangeCard } from '../components/ui/OrangeCard'
import { useI18n } from '../lib/i18n'

const TRUST_ICONS = [Zap, MessagesSquare, Target, Handshake]

export const Route = createFileRoute('/quote')({
  head: () => ({
    meta: [
      { title: 'Get a Straight Quote | Jayed Studio' },
      { name: 'description', content: 'Tell us what you need and get a real price and timeline in 24 hours. No discovery calls, no upsell, no overkill.' },
      { property: 'og:url', content: 'https://jayed.studio/quote' },
      { property: 'og:title', content: 'Get a Straight Quote | Jayed Studio' },
      { property: 'og:description', content: 'Tell us what you need and get a real price and timeline in 24 hours. No discovery calls, no upsell, no overkill.' },
      { property: 'og:image', content: 'https://jayed.studio/icon.png' },
      { name: 'twitter:title', content: 'Get a Straight Quote | Jayed Studio' },
      { name: 'twitter:description', content: 'Tell us what you need and get a real price and timeline in 24 hours. No discovery calls, no upsell, no overkill.' },
    ],
    links: [{ rel: 'canonical', href: 'https://jayed.studio/quote' }],
  }),
  component: QuotePage,
})

function QuotePage() {
  const { t } = useI18n()

  return (
    <div className="min-h-screen bg-[var(--c-bg)] flex flex-col lg:flex-row">

      {/* ── Left panel: the homepage orange card ── */}
      <div className="p-3 lg:sticky lg:top-0 lg:h-screen lg:w-[40%] md:p-4">
        <OrangeCard className="h-full min-h-[560px]">
          <div className="flex h-full flex-col justify-between px-8 pb-10 pt-32 md:px-12">
            <div>
              <p className="mb-5 font-mono text-[12px] uppercase tracking-[0.08em] text-white/80">{t.quotePage.label}</p>
              <h1 className="mb-5 font-semibold text-white [text-shadow:0_2px_24px_rgba(120,20,0,0.35)]" style={{ fontSize: 'clamp(2.5rem, 4vw, 3.75rem)', lineHeight: 1 }}>
                {t.quotePage.heading1}
                <br />
                <span className="text-[#FFE2A8]">{t.quotePage.heading2}</span>
              </h1>
              <p className="max-w-sm text-[17px] leading-relaxed text-white/90">{t.quotePage.sub}</p>

              <div className="mt-10 space-y-5">
                {t.quotePage.trustItems.map(({ label, sub }, i) => {
                  const Icon = TRUST_ICONS[i % TRUST_ICONS.length]!
                  return (
                    <div key={label} className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15">
                        <Icon size={16} strokeWidth={1.75} className="text-white" />
                      </span>
                      <div>
                        <p className="m-0 text-[15px] font-medium text-white">{label}</p>
                        <p className="m-0 mt-0.5 text-[13px] text-white/75">{sub}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="mt-12 border-t border-white/20 pt-6">
              <p className="m-0 text-[13px] text-white/75">{t.quotePage.preferEmail}</p>
              <a href="mailto:info@jayed.studio" className="text-[15px] font-medium text-white no-underline hover:underline">info@jayed.studio</a>
            </div>
          </div>
        </OrangeCard>
      </div>

      {/* ── Right panel — form ── */}
      <div className="flex-1 flex items-start justify-center px-6 md:px-12 pt-16 pb-20 lg:pt-28">
        <div className="w-full max-w-xl">
          <QuoteForm />
        </div>
      </div>

    </div>
  )
}
