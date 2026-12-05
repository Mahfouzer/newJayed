import type { ReactNode } from 'react'

// The homepage's signature surface: rounded orange card, warm gradient, drifting logo-dot pattern with a few flashing.
// Keyframes (dot-drift / dot-flash) live in styles.css, which also stops them for reduced motion.

const CELL = 70
const QW = 2100, QH = 1260 // one quadrant; layer is 2x2 quadrants and drifts by one, so the loop is seamless
const dots = (cx: number, cy: number, fill: string) =>
  [-8, 0, 8].map((dx) => `<rect x='${cx + dx - 2.2}' y='${cy - 2.2}' width='4.4' height='4.4' rx='1.2' fill='${fill}'/>`).join('')
const TILE = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><g opacity='0.3'>${dots(35, 35, '#FFD27A')}${dots(105, 105, '#FFF4E6')}</g></svg>`)}")`
const FLASH_IMG = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><g opacity='0.85'>${dots(12, 12, '#FFFFFF')}</g></svg>`)}")`
// ~5% of the pattern's own clusters light up; seeded so server and client match
const FLASH = (() => {
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const out: { x: number; y: number; d: number; t: number }[] = []
  for (let y = 0; y < QH / CELL; y++)
    for (let x = 0; x < QW / CELL; x++)
      if ((x + y) % 2 === 0 && rnd() < 0.05) out.push({ x: x * CELL + 35, y: y * CELL + 35, d: rnd() * 8, t: 4 + rnd() * 4 })
  return out
})()

export const ORANGE_BG =
  'radial-gradient(ellipse 60% 55% at 80% 20%, #FF7A1A 0%, transparent 70%), radial-gradient(ellipse 70% 70% at 10% 100%, #A8180A 0%, transparent 70%), linear-gradient(160deg, #EE5A08 0%, #DC4206 50%, #B92A08 100%)'

export function DotField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute left-0 top-0 animate-dot-drift" style={{ width: QW * 2, height: QH * 2, backgroundImage: TILE }}>
        {[0, 1].flatMap((qx) => [0, 1].flatMap((qy) => FLASH.map((f, i) => (
          <span
            key={`${qx}${qy}${i}`}
            className="dot-flash absolute h-6 w-6"
            style={{ left: f.x + qx * QW - 12, top: f.y + qy * QH - 12, animationDelay: `${f.d}s`, animationDuration: `${f.t}s`, backgroundImage: FLASH_IMG }}
          />
        ))))}
      </div>
    </div>
  )
}

export function OrangeCard({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <section className={`relative overflow-hidden rounded-[32px] bg-[#F55E00] text-white ${className}`} style={{ backgroundImage: ORANGE_BG }}>
      <DotField />
      <div className="relative z-10 h-full">{children}</div>
    </section>
  )
}

const HEAD = 'font-semibold text-white [text-shadow:0_2px_24px_rgba(120,20,0,0.35)]'

// Inner-page hero: same card, shorter, label + headline + sub + optional actions
export function PageHero({ label, title, accent, sub, children }: { label?: ReactNode; title: ReactNode; accent?: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <OrangeCard className="mx-3 mt-3 md:mx-4 md:mt-4">
      <div className="mx-auto flex min-h-[min(62vh,560px)] max-w-6xl flex-col justify-end px-6 pb-14 pt-36 md:pb-16">
        {label && <p className="mb-5 font-mono text-[12px] uppercase tracking-[0.08em] text-white/80">{label}</p>}
        <h1 className={`${HEAD} max-w-4xl`} style={{ fontSize: 'clamp(2.75rem, 6vw, 5rem)', lineHeight: 1 }}>
          {title}
          {accent && <> <span className="text-[#FFE2A8]">{accent}</span></>}
        </h1>
        {sub && <div className="mt-6 max-w-xl text-lg font-medium text-white/95">{sub}</div>}
        {children && <div className="mt-9 flex flex-wrap gap-3">{children}</div>}
      </div>
    </OrangeCard>
  )
}

export const pillWhite = 'rounded-full bg-white px-6 py-3 text-[15px] font-medium text-[#7A1F0A] no-underline transition-transform active:scale-[0.97]'
export const pillGhost = 'rounded-full border border-white/60 px-6 py-3 text-[15px] font-medium text-white no-underline transition-colors hover:bg-white/10'
