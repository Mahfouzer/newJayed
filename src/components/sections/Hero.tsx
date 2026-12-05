import { motion } from 'framer-motion'
import { Link } from '@tanstack/react-router'
import { LtrIsolate } from '../ui/LtrIsolate'
import { OrangeCard } from '../ui/OrangeCard'
import { useI18n } from '../../lib/i18n'

// Official marks from Simple Icons, stored in /public/images/tech
const TECHS: [string, string][] = [
  ['React', 'react'], ['Next.js', 'nextdotjs'], ['React Native', 'react'], ['Flutter', 'flutter'],
  ['Vue', 'vuedotjs'], ['Angular', 'angular'], ['TypeScript', 'typescript'], ['Node.js', 'nodedotjs'],
  ['PHP', 'php'], ['Laravel', 'laravel'], ['Tailwind CSS', 'tailwindcss'], ['PostgreSQL', 'postgresql'],
]

const ZIGZAG =
  'polygon(0 0,100% 0,100% calc(100% - 10px),95% 100%,90% calc(100% - 10px),85% 100%,80% calc(100% - 10px),75% 100%,70% calc(100% - 10px),65% 100%,60% calc(100% - 10px),55% 100%,50% calc(100% - 10px),45% 100%,40% calc(100% - 10px),35% 100%,30% calc(100% - 10px),25% 100%,20% calc(100% - 10px),15% 100%,10% calc(100% - 10px),5% 100%,0 calc(100% - 10px))'

export function Hero() {
  const { t } = useI18n()
  const s = t.studio

  return (
    <OrangeCard className="mx-3 mt-3 md:mx-4 md:mt-4">
      <div className="flex min-h-[calc(100svh-1.5rem)] flex-col md:min-h-[calc(100svh-2rem)]">
      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-14 px-6 pb-16 pt-32 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="mb-6 font-semibold text-white [text-shadow:0_2px_24px_rgba(120,20,0,0.35)]" style={{ fontSize: 'clamp(2.75rem, 5.5vw, 4.75rem)', lineHeight: 1 }}>
            {/* one phrase per line */}
            {s.receiptHeading.split(/(?<=\.)\s+/).map((line) => <span key={line} className="block">{line}</span>)}
            <span className="block text-[#FFE2A8]">{s.receiptAccent}</span>
          </h1>
          <p className="mb-10 max-w-lg text-lg font-medium text-white">{t.hero.subtext}</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/quote" className="rounded-full bg-white px-6 py-3 text-[15px] font-medium text-[#7A1F0A] no-underline">{t.hero.cta1}</Link>
            <Link to="/projects" className="rounded-full border border-white/60 px-6 py-3 text-[15px] font-medium text-white no-underline">{t.hero.cta2}</Link>
          </div>
        </div>

        {/* gentle float after the print-in; transform-only so it stays cheap */}
        <motion.div
          className="mx-auto w-full max-w-[380px]"
          animate={{ y: [0, -14, 0], rotate: [0, -1, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 2.4 }}
        >
        <div className="overflow-hidden pb-10">
          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            transition={{ duration: 2.4, ease: [0.25, 1, 0.5, 1] }}
            className="rotate-[2deg] bg-white px-7 pb-10 pt-8 font-mono text-[13px] text-[#1C1410] shadow-[0_30px_60px_-30px_rgba(40,10,40,0.5)]"
            style={{ clipPath: ZIGZAG }}
          >
            <img src="/images/jayed-logo.png" alt="Jayed" className="mx-auto mb-2 h-8 w-auto" />
            <p className="mb-5 text-center text-[11px] uppercase tracking-[0.1em] text-[#8A7F78]">{s.receiptPlace}</p>
            <div className="border-y border-dashed border-[#1C1410]/30 py-4">
              {s.receiptLines.map(([a, b]) => (
                <div key={a} className="flex justify-between gap-4 py-1">
                  <span>{a}</span>
                  <span className={b === '0' ? 'text-[#C2410C]' : ''}>{b}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between gap-4 pt-4 text-[15px] font-medium uppercase">
              <span>{s.receiptTotal}</span>
              <span className="text-end">{s.receiptTotalValue}</span>
            </div>
            <p className="mt-6 text-center text-[11px] text-[#8A7F78]">{s.receiptThanks}</p>
          </motion.div>
        </div>
        </motion.div>
      </div>

      {/* Tech logos */}
      <LtrIsolate className="relative z-10 overflow-hidden border-t border-white/20 py-5 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="flex w-max animate-tech-marquee">
          {[...TECHS, ...TECHS].map(([name, slug], i) => (
            <span key={i} className="mx-7 flex items-center gap-2.5 whitespace-nowrap text-[14px] font-medium text-white/90" aria-hidden={i >= TECHS.length || undefined}>
              <span className="h-6 w-6 bg-white/90" style={{ maskImage: `url(/images/tech/${slug}.svg)`, WebkitMaskImage: `url(/images/tech/${slug}.svg)`, maskSize: 'contain', WebkitMaskSize: 'contain', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat' }} />
              {name}
            </span>
          ))}
        </div>
      </LtrIsolate>

      <style>{`
        @keyframes tech-marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        .animate-tech-marquee { animation: tech-marquee 40s linear infinite }
      `}</style>
      </div>
    </OrangeCard>
  )
}
