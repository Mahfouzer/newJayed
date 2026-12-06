import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { CheckCheck } from 'lucide-react'
import { FadeIn } from '../ui/FadeIn'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { useI18n } from '../../lib/i18n'

// **text** in the copy becomes bold
const bold = (s: string) =>
  s.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i} className="font-semibold">{part}</strong> : part))

// Reactions the client drops on each of Jayed's replies
const REACTIONS = ['👍', '😂', '🙏', '❤️']

// One beat of the conversation per entry; ms = wait before it happens
type Beat = { kind: 'client' | 'typing' | 'reply' | 'react'; step: number; ms: number }
const script = (n: number): Beat[] =>
  Array.from({ length: n }).flatMap((_, step) => [
    { kind: 'client' as const, step, ms: step ? 1100 : 400 },
    { kind: 'typing' as const, step, ms: 700 },
    { kind: 'reply' as const, step, ms: 1500 },
    { kind: 'react' as const, step, ms: 800 },
  ])

// layout: older bubbles glide up when a new one lands instead of snapping
const bubble = {
  layout: 'position' as const,
  initial: { opacity: 0, y: 14, scale: 0.92 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
}

export function Process() {
  const { t } = useI18n()
  const reduced = useReducedMotion()
  const steps = t.process.steps
  const beats = script(steps.length)

  const sectionRef = useRef<HTMLElement>(null)
  const [at, setAt] = useState(0) // beats shown so far; all of them once reduced motion is known

  // scroll drives the conversation: each slice of the pinned section reveals the next beat
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (reduced) return
    const next = Math.min(beats.length, Math.floor(v * (beats.length + 1)))
    setAt((a) => (a === next ? a : next))
  })
  useEffect(() => { if (reduced) setAt(beats.length) }, [reduced, beats.length])

  const played = beats.slice(0, at)
  const has = (kind: Beat['kind'], step: number) => played.some((b) => b.kind === kind && b.step === step)
  const typingNow = played.at(-1)?.kind === 'typing'

  return (
    <section ref={sectionRef} className="isolate relative bg-[var(--tw-sand)]" style={{ height: reduced ? undefined : `${100 + beats.length * 22}vh` }}>
      {/* below lg the pinned panel is exactly one screen: heading on top, the chat fills the rest */}
      <div className={`isolate ${reduced ? 'relative section-gap' : 'sticky top-0 flex h-svh flex-col pb-6 pt-24 lg:h-auto lg:min-h-screen lg:flex-row lg:items-center lg:py-24'}`}>
      <div className={`mx-auto grid w-full max-w-6xl px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-20 ${reduced ? 'gap-12' : 'min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-6 lg:flex-none lg:grid-rows-none'}`}>
        <div>
          <FadeIn>
            <p className="mb-3 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--c-muted)]">{t.process.label}</p>
            <h2 className="text-[var(--c-hi)]" style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)', lineHeight: 1.02 }}>
              {t.process.heading}
            </h2>
            {/* the step list only fits beside the chat; on phones the replies carry the same titles */}
            <ol className={`mt-6 space-y-2 ${reduced ? '' : 'hidden lg:block'}`}>
              {steps.map((s, i) => (
                <li
                  key={s.title}
                  className={`flex gap-3 text-[15px] transition-colors duration-300 ${has('reply', i) ? 'text-[var(--c-hi)]' : 'text-[var(--c-muted)]'}`}
                >
                  <span className="font-mono text-[12px] leading-6 text-[#C2410C]">{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                </li>
              ))}
            </ol>
            <p className="mt-4 max-w-sm text-sm text-[var(--c-muted)] lg:mt-8">{t.process.footer}</p>
          </FadeIn>
        </div>

        {/* The chat */}
        <div className="flex min-h-0 flex-col overflow-hidden rounded-[32px] border border-[var(--c-gborder-md)] bg-[#FFDCC2] shadow-[0_40px_80px_-50px_rgba(71,24,7,0.5)]">
          <div className="flex items-center gap-3 bg-[#1C1410] px-5 py-4 text-white">
            <img src="/images/jayed-logo.webp" alt="" className="h-9 w-9 rounded-full bg-white object-contain p-1.5" />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium leading-tight">{t.studio.chatName}</p>
              <p className="text-[12px] text-white/60">{typingNow ? '…' : t.studio.chatStatus}</p>
            </div>
          </div>

          <div className={`flex flex-col justify-end gap-3 overflow-hidden px-4 py-6 [mask-image:linear-gradient(to_bottom,transparent,black_12%)] md:px-6 ${reduced ? 'h-[min(560px,62vh)]' : 'min-h-0 flex-1 lg:h-[min(560px,62vh)] lg:flex-none'}`}>
            <AnimatePresence initial={false} mode="popLayout">
              {steps.map((s, i) => [
                has('client', i) && (
                  <motion.div key={`c${i}`} {...bubble} className="ms-auto max-w-[80%] origin-bottom-right rounded-2xl rounded-se-sm bg-[#F55E00] px-4 py-2.5 text-[15px] text-white">
                    {bold(t.studio.clientAsks[i]!)}
                    <span className="ms-2 inline-flex translate-y-0.5 text-white/80"><CheckCheck size={14} /></span>
                  </motion.div>
                ),
                typingNow && played.at(-1)!.step === i && (
                  <motion.div key={`t${i}`} {...bubble} className="flex w-fit gap-1 rounded-2xl rounded-ss-sm bg-white px-4 py-3">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-2 w-2 animate-bounce rounded-[2px] bg-[#C2410C]" style={{ animationDelay: `${d * 120}ms` }} />
                    ))}
                  </motion.div>
                ),
                has('reply', i) && (
                  <motion.div key={`r${i}`} {...bubble} className={`relative max-w-[85%] origin-bottom-left rounded-2xl rounded-ss-sm bg-white px-4 py-3 text-[#1C1410] ${has('react', i) ? 'mb-3' : ''}`}>
                    <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#C2410C]">
                      {String(i + 1).padStart(2, '0')} · <strong className="font-semibold">{s.title}</strong>
                    </p>
                    <p className="text-[15px] leading-snug">{bold(s.body)}</p>
                    {has('react', i) && (
                      <motion.span
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: [0, 1.4, 1], rotate: 0 }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        className="absolute -bottom-4 end-3 flex h-8 items-center rounded-full border border-[#FFDCC2] bg-white px-2 text-[16px] shadow-[0_4px_10px_rgba(28,8,6,0.12)]"
                        aria-label="reaction"
                      >
                        {REACTIONS[i % REACTIONS.length]}
                      </motion.span>
                    )}
                  </motion.div>
                ),
              ])}
            </AnimatePresence>
          </div>
        </div>
      </div>
      </div>
    </section>
  )
}
