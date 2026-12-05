import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from '@tanstack/react-router'
import { SettingsMenu } from './SettingsMenu'
import { useI18n } from '../../lib/i18n'

const pillStyle = (scrolled: boolean) => ({
  backgroundColor: 'var(--tw-pill)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  boxShadow: `${scrolled ? '0 18px 48px' : '0 14px 42px'} rgba(71,24,7,0.12), inset 0 1px 0 rgba(255,255,255,0.58)`,
})

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const { t } = useI18n()

  const navLinks = [
    { to: '/', label: t.nav.home },
    { to: '/projects', label: t.nav.work },
    { to: '/about', label: t.nav.about },
    { to: '/blogs', label: t.nav.blog },
  ]

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between gap-3 px-6 pt-6 md:px-12 md:pt-8">
      {/* Floating pill: logo + links */}
      <div
        className="pointer-events-auto rounded-[30px] transition-[box-shadow] duration-300"
        style={pillStyle(scrolled)}
      >
        <div className="flex h-[60px] items-center gap-6 ps-7 pe-3 md:pe-5">
          <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="group flex shrink-0 items-center no-underline">
            <span className="relative inline-flex h-7 items-center">
              <img
                src="/images/jayed-logo.webp"
                alt="Jayed Studio"
                className="h-[22px] w-auto transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:opacity-0"
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />
              <span
                aria-hidden="true"
                className="font-arabic absolute inset-0 flex translate-y-1 items-center justify-center text-[26px] leading-none text-[#F55E00] opacity-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-hover:opacity-100"
              >
                چيد
              </span>
            </span>
          </Link>

          <nav className="hidden items-center md:flex" onMouseLeave={() => setHovered(null)}>
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onMouseEnter={() => setHovered(to)}
                className="relative rounded-full px-4 py-2.5 text-[14px] tracking-[0.03em] text-[var(--tw-ink)] no-underline"
                activeOptions={{ exact: to === '/' }}
                activeProps={{ className: 'font-medium !text-[#C2410C]' }}
              >
                {({ isActive }) => (<>
                {isActive && hovered === null && (
                  <motion.span layoutId="nav-hover" className="absolute inset-0 rounded-full bg-[#F55E00]/12" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
                )}
                {hovered === to && (
                  <motion.span
                    layoutId="nav-hover"
                    className="absolute inset-0 rounded-full bg-[#E84F03] shadow-[0_8px_18px_rgba(31,5,0,0.12)]"
                    transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  />
                )}
                <span className={`relative transition-colors duration-150 ${hovered === to ? 'text-white' : ''}`}>{label}</span>
                </>)}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--c-hi)] transition-colors hover:bg-[var(--c-raised)]/35 md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <span className="relative block h-[14px] w-5" aria-hidden>
              <span
                className="absolute left-0 top-0 block h-0.5 w-5 rounded-sm bg-current transition-transform duration-300"
                style={{ transform: menuOpen ? 'translateY(6px) rotate(45deg)' : 'none' }}
              />
              <span
                className="absolute left-0 top-[12px] block h-0.5 w-5 rounded-sm bg-current transition-transform duration-300"
                style={{ transform: menuOpen ? 'translateY(-6px) rotate(-45deg)' : 'none' }}
              />
            </span>
          </button>
        </div>

        {menuOpen && (
          <nav className="flex flex-col gap-1 px-6 pb-5 md:hidden">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className="py-2 text-lg text-[var(--c-hi)] no-underline"
                activeProps={{ className: 'text-[#C2410C]' }}
                activeOptions={{ exact: to === '/' }}
              >
                {label}
              </Link>
            ))}
            <Link
              to="/quote"
              onClick={() => setMenuOpen(false)}
              className="mt-3 rounded-full bg-[#F55E00] px-5 py-3 text-center text-[15px] font-medium text-white no-underline"
            >
              {t.nav.getQuote}
            </Link>
          </nav>
        )}
      </div>

      {/* Second pill: theme, language, quote */}
      <div
        className="pointer-events-auto flex h-[60px] items-center gap-2 rounded-[30px] px-2.5"
        style={pillStyle(scrolled)}
      >
        <SettingsMenu />
        <Link
          to="/quote"
          className="btn-sunset hidden rounded-full px-5 py-2.5 text-[14px] font-medium text-white no-underline transition-transform active:scale-[0.97] md:inline-flex"
        >
          {t.nav.getQuote}
        </Link>
      </div>
    </header>
  )
}
