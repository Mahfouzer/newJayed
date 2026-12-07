import { FadeIn } from '../ui/FadeIn'
import { useI18n } from '../../lib/i18n'

/** Photos stay in code; copy lives in `t.testimonials.items`. */
const TESTIMONIAL_PHOTOS = ['/images/Max.png', '/images/Basel.png', null, null] as const

type Item = { quote: string; name: string; role: string; initial: string; project: string }

function Person({ item, i, light }: { item: Item; i: number; light?: boolean }) {
  const photo = TESTIMONIAL_PHOTOS[i]
  return (
    <figcaption className="mt-auto flex items-center gap-3 pt-5">
      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[#F55E00]/20">
        {photo ? (
          <img src={photo} alt={item.name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-[family-name:var(--font-display)] text-xl text-[#C2410C]">{item.initial}</div>
        )}
      </div>
      <div className="min-w-0">
        <p className={`truncate font-mono text-[14px] uppercase ${light ? 'text-white' : 'text-[var(--tw-ink)]'}`}>{item.name}</p>
        <p className={`truncate font-mono text-[11px] uppercase ${light ? 'text-white/70' : 'text-[var(--tw-grey)]'}`}>{item.role}</p>
      </div>
    </figcaption>
  )
}

function Quote({ item, i, big, className = '' }: { item: Item; i: number; big?: boolean; className?: string }) {
  return (
    <FadeIn delay={i * 0.06} className={className}>
      <figure className="m-0 flex h-full flex-col rounded-3xl border border-[var(--c-gborder-md)] bg-[var(--tw-card)] p-6 md:p-7">
        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.04em] text-[#C2410C]">{item.project}</p>
        <blockquote
          className={`m-0 text-[var(--tw-ink)] ${big ? 'font-[family-name:var(--font-display)] text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.1] tracking-[-0.02em]' : 'text-[15px] font-medium leading-[1.4]'}`}
        >
          {item.quote}
        </blockquote>
        <Person item={item} i={i} />
      </figure>
    </FadeIn>
  )
}

// Bento box: tiles of different sizes interlocking on a 4-column grid
export function Testimonials() {
  const { t } = useI18n()
  const items = t.testimonials.items as Item[]
  const [a, b, c, d] = items

  return (
    <section className="isolate section-gap relative bg-[linear-gradient(var(--tw-peach)_0%,var(--tw-sand)_70%)]">
      <div className="mx-auto grid max-w-[1280px] gap-3 px-4 md:grid-cols-2 md:px-8 lg:grid-cols-4 lg:auto-rows-[minmax(210px,auto)]">
        {/* heading tile */}
        <FadeIn className="md:col-span-2">
          <div className="sunset-card grain relative flex h-full min-h-[210px] flex-col justify-end overflow-hidden rounded-3xl p-7">
            <p className="relative z-10 mb-2 font-mono text-[12px] uppercase tracking-[0.06em] text-white/85">{t.testimonials.label}</p>
            <h2 className="relative z-10 text-white" style={{ fontSize: 'clamp(2rem, 3.6vw, 3.25rem)', lineHeight: 1.02 }}>
              {t.testimonials.heading}
            </h2>
          </div>
        </FadeIn>

        {a && <Quote item={a} i={0} big className="md:col-span-2 lg:row-span-2" />}
        {b && <Quote item={b} i={1} className="lg:row-span-2" />}

        {/* work tile */}
        <FadeIn delay={0.1}>
          <div className="relative h-full min-h-[210px] overflow-hidden rounded-3xl">
            <img src="/images/SKMD1.jpg" alt="Dubai Sports World platform" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </FadeIn>

        {c && <Quote item={c} i={2} />}
        {d && <Quote item={d} i={3} className="lg:col-span-2" />}
      </div>
    </section>
  )
}
