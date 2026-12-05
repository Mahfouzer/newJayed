import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Cookie } from 'lucide-react'
import { useI18n } from '../../lib/i18n'

declare global { interface Window { __loadAnalytics?: () => void } }

export function CookieToast() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try { if (!localStorage.getItem('cookies')) setOpen(true) } catch {}
  }, [])

  const choose = (v: 'accept' | 'decline') => {
    try { localStorage.setItem('cookies', v) } catch {}
    if (v === 'accept') window.__loadAnalytics?.()
    setOpen(false)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="region"
          aria-label="Cookies"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 1.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, y: 24, transition: { duration: 0.25 } }}
          className="fixed bottom-4 start-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-4 rounded-[22px] border border-[var(--c-gborder-md)] bg-[var(--c-paper)] p-2 ps-4 shadow-[0_20px_50px_-20px_rgba(71,24,7,0.45)] sm:max-w-md"
        >
          <Cookie size={18} strokeWidth={1.5} className="shrink-0 text-[#C2410C]" />
          <p className="m-0 text-[13px] leading-snug text-[var(--c-body)]">{t.cookies.text}</p>
          <div className="flex shrink-0 gap-1.5">
            <button type="button" onClick={() => choose('decline')} className="rounded-full px-3 py-2 text-[13px] text-[var(--c-muted)] hover:text-[var(--c-hi)]">{t.cookies.decline}</button>
            <button type="button" onClick={() => choose('accept')} className="rounded-full bg-[#F55E00] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#C2410C]">{t.cookies.accept}</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
