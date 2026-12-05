import { useRef } from 'react'
import { Globe, Smartphone, ShoppingBag } from 'lucide-react'
import { motion, useScroll, useTransform, motionValue, type MotionValue } from 'framer-motion'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { FadeIn } from '../ui/FadeIn'
import { useI18n } from '../../lib/i18n'

// Real work at the bottom of each card
const SERVICE_ART = [
  { Icon: Globe, shots: ['/images/quran1.jpg', '/images/datajolt1.jpg', '/images/electricKiwi.jpg'] },
  { Icon: Smartphone, shots: ['/images/SKMD1.jpg'] },
  { Icon: ShoppingBag, shots: ['/images/samama.jpg'] },
]

// Measured from tenwestagency.com: cards start gathered in the centre and
// spread into three columns as the section scrolls up. Not pinned.
const START = [
  { x: 400, scale: 1 },
  { x: 0, scale: 0.5 },
  { x: -470, scale: 0 },
]

function ServiceCard({ idx, title, body, p }: { idx: number; title: string; body: string; p?: MotionValue<number> }) {
  const { Icon, shots } = SERVICE_ART[idx]!
  const start = START[idx]!
  // ponytail: static cards still need a value for the hooks; this one never moves
  const fallback = useRef(motionValue(1)).current
  const src = p ?? fallback
  const x = useTransform(src, [0, 1], [start.x, 0])
  const scale = useTransform(src, [0, 1], [start.scale, 1])

  return (
    <motion.div
      style={p ? { x, scale, zIndex: 3 - idx } : undefined}
      className="relative flex h-[515px] flex-col overflow-hidden rounded-3xl bg-[var(--tw-card)] [will-change:transform]"
    >
      <div className="p-8">
        <div className="mb-7 flex h-11 w-11 items-center justify-center rounded-xl bg-[linear-gradient(153deg,#FF8B52_0%,#E84F03_100%)] text-white shadow-[inset_0_2px_2px_rgba(255,255,255,0.25)]">
          <Icon size={22} strokeWidth={1.75} />
        </div>
        <h3 className="mb-4 text-[clamp(1.6rem,2.3vw,2rem)] font-medium leading-[1.1] text-[#E85002]">{title}</h3>
        <p className="text-base font-medium leading-[1.25] tracking-[0.04em] text-[var(--tw-grey)]">{body}</p>
      </div>
      <div className="relative mt-auto h-[230px]">
        {shots.length > 1 ? (
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-3">
            {shots.map((s, i) => (
              <img
                key={s}
                src={s}
                alt=""
                loading="lazy"
                className={`rounded-t-lg object-cover object-top shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)] ${i === 1 ? 'z-10 h-[200px] w-[56%]' : 'h-[150px] w-[34%] opacity-90'}`}
              />
            ))}
          </div>
        ) : (
          <img
            src={shots[0]}
            alt=""
            loading="lazy"
            className="absolute bottom-0 left-1/2 h-[210px] w-[82%] -translate-x-1/2 rounded-t-xl object-cover object-top shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)]"
          />
        )}
      </div>
    </motion.div>
  )
}


export function Services() {
  const { t } = useI18n()
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start 0.15'] })

  return (
    <section className="isolate relative overflow-hidden bg-[linear-gradient(var(--tw-sand)_20%,var(--tw-peach)_100%)] py-24 md:py-28">
      <div className="mx-auto max-w-[1280px] px-4 md:px-20">
        <FadeIn className="mx-auto mb-16 max-w-xl text-center">
          <h2 className="text-[clamp(2.25rem,4vw,3rem)] leading-[1.1] text-[var(--tw-ink)]">{t.services.heading}</h2>
          <p className="mt-4 text-[17px] font-medium tracking-[0.04em] text-[var(--tw-grey)]">{t.services.sub}</p>
        </FadeIn>

        <div ref={ref} className="hidden grid-cols-3 gap-2 lg:grid">
          {t.services.items.map(({ title, body }, i) => (
            <ServiceCard key={title} idx={i} title={title} body={body} p={reduced ? undefined : scrollYProgress} />
          ))}
        </div>

        <div className="grid gap-3 lg:hidden">
          {t.services.items.map(({ title, body }, i) => (
            <FadeIn key={title} delay={i * 0.06}>
              <ServiceCard idx={i} title={title} body={body} />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}
