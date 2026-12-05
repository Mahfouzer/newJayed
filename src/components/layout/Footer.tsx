import { Link } from '@tanstack/react-router'
import { useI18n } from '../../lib/i18n'

const WA = `https://wa.me/${(import.meta.env.VITE_WHATSAPP_NUMBER || '+201286854355').replace(/[^0-9]/g, '')}`
const SOCIALS = [
                {
                  href: 'https://www.facebook.com/jayedstudioo',
                  label: 'Facebook',
                  icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  ),
                },
                {
                  href: 'https://www.instagram.com/jayed.studio/',
                  label: 'Instagram',
                  icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                    </svg>
                  ),
                },
                {
                  href: 'https://www.linkedin.com/company/jayedstudio',
                  label: 'LinkedIn',
                  icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                  ),
                },
              ]

const heading = 'mb-5 text-[14px] font-semibold'
const link = 'text-[14px] no-underline opacity-70 transition-opacity hover:opacity-100'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="px-3 pb-3 md:px-4 md:pb-4">
      <div className="footer-card relative overflow-hidden rounded-[32px] shadow-[0_30px_60px_-40px_rgba(71,24,7,0.35)]">
        {/* soft concentric arcs in the corner */}
        <svg className="pointer-events-none absolute -right-40 -top-40 h-[640px] w-[640px] opacity-60" viewBox="0 0 640 640" fill="none" aria-hidden="true">
          {[120, 190, 260, 330].map((r) => (
            <circle key={r} cx="420" cy="320" r={r} stroke="#F55E00" strokeOpacity="0.12" strokeWidth="44" />
          ))}
        </svg>

        <div className="relative mx-auto max-w-6xl px-6 pt-16 md:px-10">
          <div className="grid gap-12 md:grid-cols-[1.4fr_0.8fr_1.4fr_1.2fr]">
            <div>
              <img src="/images/jayed-logo.png" alt="Jayed Studio" className="mb-5 h-8 w-auto" />
              <p className="max-w-xs text-[14px] leading-relaxed opacity-70">{t.footer.tagline1} {t.footer.tagline2}</p>
            </div>
            <div>
              <p className={heading}>{t.footer.studioLabel}</p>
              <ul className="m-0 list-none space-y-3 p-0">
                {t.footer.navLinks.map(({ label, to }) => (
                  <li key={to}><Link to={to} className={link}>{label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <p className={heading}>{t.footer.marketsLabel}</p>
              <ul className="m-0 list-none space-y-3 p-0">
                {t.footer.cities.map(({ label, to }) => (
                  <li key={to}><Link to={to} className={link}>{label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <p className={heading}>{t.studio.footerCta}</p>
              <div className="flex items-center gap-2 rounded-full border border-[#F55E00]/25 bg-[var(--c-paper)]/60 p-1.5 ps-5">
                <span className="flex-1 truncate text-[13px] opacity-60">info@jayed.studio</span>
                <Link to="/quote" className="rounded-full bg-[#F55E00] px-4 py-2 text-[13px] font-medium text-white no-underline transition-colors hover:bg-[#C2410C]">{t.studio.heroCta}</Link>
              </div>
              <a href={WA} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[13px] text-[#C2410C] no-underline hover:underline">{t.studio.whatsapp} →</a>
            </div>
          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-[#F55E00]/15 py-7 text-[13px] md:flex-row">
            <a href="mailto:info@jayed.studio" className="no-underline opacity-70 hover:opacity-100">info@jayed.studio</a>
            <p className="m-0 opacity-60">{t.footer.copyright}</p>
            <div className="flex gap-2">
              {SOCIALS.map(({ href, label, icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F55E00]/25 opacity-70 transition-all hover:border-[#F55E00] hover:text-[#F55E00] hover:opacity-100">
                  {icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
