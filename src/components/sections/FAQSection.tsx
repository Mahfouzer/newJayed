import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, MessageCircle } from 'lucide-react'
import { FadeIn } from '../ui/FadeIn'
import { useI18n } from '../../lib/i18n'

const WA = `https://wa.me/${(import.meta.env.VITE_WHATSAPP_NUMBER || '+201286854355').replace(/[^0-9]/g, '')}`

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(0)
  const { t } = useI18n()

  return (
    <section className="isolate relative overflow-hidden bg-[linear-gradient(var(--tw-sand),var(--tw-peach))] px-3 py-24 text-[var(--c-hi)] md:px-6 md:py-32">
      {/* ember glow + grain */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(70%_80%_at_50%_100%,rgba(245,94,0,0.18),transparent_70%)]" aria-hidden="true" />
      
      <div className="relative z-10 mx-auto grid max-w-6xl gap-12 px-3 lg:grid-cols-[0.9fr_1.4fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <FadeIn>
            <p className="mb-4 font-mono text-[12px] uppercase tracking-[0.08em] text-[#C2410C]">{t.faq.label}</p>
            <h2 className="mb-10 text-[var(--c-hi)]" style={{ fontSize: 'clamp(2.75rem, 6vw, 4.75rem)', lineHeight: 0.98 }}>
              {t.faq.heading}
            </h2>
            <a
              href={WA}
              target="_blank"
              rel="noreferrer"
              className="group flex max-w-sm items-center gap-4 rounded-3xl border border-[var(--c-gborder-md)] bg-[var(--c-bg)] p-5 text-[var(--c-hi)] no-underline shadow-[0_20px_40px_-30px_rgba(71,24,7,0.4)] transition-colors hover:border-[#F55E00]/40"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(153deg,#FF8B52_0%,#E84F03_100%)] shadow-[inset_0_2px_2px_rgba(255,255,255,0.25)]">
                <MessageCircle size={22} strokeWidth={1.75} />
              </span>
              <span>
                <span className="block text-[16px] font-medium">{t.studio.faqHeading}</span>
                <span className="block text-[13px] text-[var(--c-muted)]">{t.studio.whatsapp} · {t.studio.footerReply}</span>
              </span>
            </a>
          </FadeIn>
        </div>

        <ol className="border-t border-[var(--c-gborder-md)]">
          {t.faq.items.map((faq, i) => {
            const isOpen = open === i
            return (
              <li key={i} className="border-b border-[var(--c-gborder-md)]">
                <FadeIn delay={i * 0.04}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="group flex w-full cursor-pointer items-start gap-5 py-6 text-start md:gap-8 md:py-7"
                  >
                    <span className={`pt-1 font-mono text-[13px] tabular-nums transition-colors ${isOpen ? 'text-[#C2410C]' : 'text-[var(--c-muted)]'}`}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={`flex-1 text-[clamp(1.15rem,1.8vw,1.4rem)] font-medium leading-snug transition-colors ${isOpen ? 'text-[var(--c-hi)]' : 'text-[var(--c-body)] group-hover:text-[var(--c-hi)]'}`}>
                      {faq.q}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${isOpen ? 'border-[#E84F03] bg-[#E84F03] text-white' : 'border-[var(--c-gborder-hi)] text-[var(--c-muted)] group-hover:border-[#F55E00]/60 group-hover:text-[#C2410C]'}`}
                    >
                      <Plus size={18} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-7 ps-[calc(13px*2+1.25rem)] text-[16px] leading-relaxed text-[var(--c-body)] md:ps-[calc(13px*2+2rem)]">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </FadeIn>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
