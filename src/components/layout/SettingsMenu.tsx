import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Monitor, Moon, Settings2, Sun } from 'lucide-react'
import { useI18n } from '../../lib/i18n'

type Mode = 'light' | 'dark' | 'auto'

function applyMode(mode: Mode) {
  const dark = mode === 'dark' || (mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
  const el = document.documentElement
  el.classList.remove('light', 'dark')
  el.classList.add(dark ? 'dark' : 'light')
  if (mode === 'auto') el.removeAttribute('data-theme')
  else el.setAttribute('data-theme', mode)
  el.style.colorScheme = dark ? 'dark' : 'light'
}

const seg = (on: boolean) =>
  `flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[13px] transition-colors ${
    on ? 'bg-[#F55E00] font-medium text-white' : 'text-[var(--c-body)] hover:bg-[var(--c-glass-hi)]'
  }`

export function SettingsMenu() {
  const { t, lang, setLang } = useI18n()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Mode>('auto')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let s: string | null = null
    try { s = localStorage.getItem('theme') } catch {} // storage can be blocked
    const m: Mode = s === 'light' || s === 'dark' ? s : 'auto'
    setMode(m)
    applyMode(m)
  }, [])

  // follow the system while on auto
  useEffect(() => {
    if (mode !== 'auto') return
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const on = () => applyMode('auto')
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [mode])

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key) }
  }, [open])

  const pick = (m: Mode) => {
    setMode(m)
    applyMode(m)
    try { localStorage.setItem('theme', m) } catch {}
  }

  const modes: [Mode, typeof Sun, string][] = [
    ['light', Sun, t.themeToggle.light],
    ['dark', Moon, t.themeToggle.dark],
    ['auto', Monitor, t.themeToggle.auto],
  ]

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={t.themeToggle.settings}
        aria-expanded={open}
        className={`flex h-10 w-10 items-center justify-center rounded-full text-[var(--tw-ink)] transition-colors hover:bg-[var(--c-glass-hi)] ${open ? 'bg-[var(--c-glass-hi)]' : ''}`}
      >
        <Settings2 size={18} strokeWidth={1.5} className={`transition-transform duration-300 ${open ? 'rotate-90' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute end-0 top-[calc(100%+14px)] w-72 origin-top-right rounded-[22px] border border-[var(--c-gborder-md)] bg-[var(--c-paper)] p-3 shadow-[0_24px_60px_-20px_rgba(71,24,7,0.4)] rtl:origin-top-left"
          >
            <p className="mb-2 px-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--c-muted)]">{t.themeToggle.theme}</p>
            <div className="flex gap-1 rounded-full bg-[var(--c-glass-md)] p-1">
              {modes.map(([m, Icon, label]) => (
                <button key={m} type="button" onClick={() => pick(m)} className={seg(mode === m)} aria-pressed={mode === m}>
                  <Icon size={14} strokeWidth={1.75} />
                  {label}
                </button>
              ))}
            </div>

            <p className="mb-2 mt-4 px-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--c-muted)]">{t.themeToggle.language}</p>
            <div className="flex gap-1 rounded-full bg-[var(--c-glass-md)] p-1">
              <button type="button" onClick={() => setLang('en')} className={seg(lang === 'en')} aria-pressed={lang === 'en'}>English</button>
              <button type="button" onClick={() => setLang('ar')} className={`${seg(lang === 'ar')} font-arabic`} aria-pressed={lang === 'ar'}>العربية</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
