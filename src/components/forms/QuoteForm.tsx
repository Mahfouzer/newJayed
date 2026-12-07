import { useId, useReducer, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { submitQuote, type QuoteData } from '../../lib/email'
import { useI18n } from '../../lib/i18n'

/** Stored & sent to email in English regardless of UI language */
const PROJECT_TYPE_VALUES = [
  'Website',
  'Mobile App',
  'E-commerce',
  'Dashboard / SaaS',
  'Something else',
] as const
const DESIGN_VALUES = [
  'I have a complete design',
  'I have a rough idea / wireframes',
  'I need design + development',
  'Redesign an existing product',
] as const
const BUDGET_VALUES = [
  'Under $5,000',
  '$5,000 – $15,000',
  '$15,000 – $40,000',
  '$40,000+',
  "I don't know yet",
] as const
const TIMELINE_VALUES = [
  'As soon as possible',
  'Within 1 month',
  'Within 3 months',
  'Still planning',
] as const

// ─── State ─────────────────────────────────────────────────────────────────────

type State = {
  step: number
  projectType: string
  hasDesign: string
  budget: string
  timeline: string
  name: string
  email: string
  company: string
  phone: string
  notes: string
}

type Action =
  | { type: 'SET'; field: keyof Omit<State, 'step'>; value: string }
  | { type: 'NEXT'; from?: number }
  | { type: 'BACK' }

const initial: State = {
  step: 0,
  projectType: '',
  hasDesign: '',
  budget: '',
  timeline: '',
  name: '',
  email: '',
  company: '',
  phone: '',
  notes: '',
}

function reducer(state: State, action: Action): State {
  if (action.type === 'SET') return { ...state, [action.field]: action.value }
  // from = the step the click happened on, so a double click or a late timer never skips a question
  if (action.type === 'NEXT') return action.from !== undefined && action.from !== state.step ? state : { ...state, step: state.step + 1 }
  if (action.type === 'BACK') return { ...state, step: Math.max(0, state.step - 1) }
  return state
}

// ─── Option chip ───────────────────────────────────────────────────────────────

function Chip({
  label,
  sub,
  selected,
  onClick,
}: {
  label: string
  sub?: string
  selected: boolean
  onClick: () => void
}) {
  const { lang } = useI18n()
  return (
    <button
      type="button"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      onClick={onClick}
      aria-pressed={selected}
      className={`group relative w-full rounded-2xl border px-5 py-4 text-start transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F55E00]/40 ${
        selected
          ? 'border-[#F55E00] bg-[var(--c-paper-sel)] shadow-[0_8px_24px_-12px_rgba(245,94,0,0.45)]'
          : 'border-[var(--c-gborder-md)] bg-[var(--c-paper)]/70 hover:-translate-y-0.5 hover:border-[#F55E00]/50 hover:bg-[var(--c-paper)]'
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="text-[15px] font-medium text-[var(--c-hi)]">{label}</span>
          {sub && <p className="mt-0.5 text-[13px] text-[var(--c-muted)]">{sub}</p>}
        </div>
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
            selected ? 'scale-100 border-[#F55E00] bg-[#F55E00]' : 'border-[var(--c-gborder-hi)] group-hover:border-[#F55E00]/60'
          }`}
        >
          {selected && (
            <svg width="11" height="11" viewBox="0 0 8 8" fill="none">
              <path d="M1.5 4l2 2 3-3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
      </div>
    </button>
  )
}

// ─── Text input ────────────────────────────────────────────────────────────────

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  // ponytail: wrapping the control in its <label> names it natively, no ids needed
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-medium text-[var(--c-body)]">
        {label}
        {required && <span aria-hidden="true" className="ms-1 text-[#F55E00]">*</span>}
      </span>
      {children}
    </label>
  )
}

const inputCls =
  'w-full rounded-xl border border-[var(--c-gborder-md)] bg-[var(--c-paper)]/80 px-4 py-3.5 text-[15px] text-[var(--c-hi)] outline-none transition-all duration-150 placeholder:text-[var(--c-muted)]/60 hover:border-[var(--c-gborder-hi)] focus:border-[#F55E00] focus:bg-[var(--c-paper)] focus:ring-4 focus:ring-[#F55E00]/15'

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -48 : 48, opacity: 0 }),
}

// ─── Main form ─────────────────────────────────────────────────────────────────

export function QuoteForm() {
  const { t } = useI18n()
  const qf = t.quoteForm
  const [state, dispatch] = useReducer(reducer, initial)
  const [direction, setDirection] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const questionId = useId()

  const set = (field: keyof Omit<State, 'step'>, value: string) =>
    dispatch({ type: 'SET', field, value })

  // picking an answer moves on by itself, after a beat so the tick is seen
  const choose = (field: keyof Omit<State, 'step'>, value: string) => {
    set(field, value)
    const from = state.step
    setTimeout(() => { setDirection(1); dispatch({ type: 'NEXT', from }) }, 280)
  }

  const next = () => {
    setDirection(1)
    dispatch({ type: 'NEXT' })
  }
  const back = () => {
    setDirection(-1)
    dispatch({ type: 'BACK' })
  }

  const canNext = [
    state.projectType !== '',
    state.hasDesign !== '',
    state.budget !== '',
    state.timeline !== '',
    state.name !== '' && state.email !== '',
  ][state.step] ?? true

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!state.name || !state.email) return
    setSubmitting(true)
    setError('')
    try {
      await submitQuote({
        data: {
          projectType: state.projectType,
          hasDesign: state.hasDesign,
          budget: state.budget,
          timeline: state.timeline,
          name: state.name,
          email: state.email,
          company: state.company || undefined,
          phone: state.phone || undefined,
          notes: state.notes || undefined,
        } as QuoteData,
      })
      setSubmitted(true)
    } catch {
      setError(qf.submitError)
    } finally {
      setSubmitting(false)
    }
  }

  const firstName = state.name.split(' ')[0] || state.name

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="py-16 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center bg-[#F55E00]/20 border border-[#F55E00]/30"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <motion.path
              d="M5 13l4 4L19 7"
              stroke="#F55E00"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            />
          </svg>
        </motion.div>
        <h3 className="text-2xl font-semibold text-[var(--c-hi)] mb-2">
          {qf.successTitle.replace('{firstName}', firstName)}
        </h3>
        <p className="text-[var(--c-muted)] text-sm max-w-sm mx-auto leading-relaxed">{qf.successSub}</p>
      </motion.div>
    )
  }

  // fixed height so switching steps never resizes the card
  return (
    <div className="flex min-h-[744px] flex-col md:h-[744px]">
      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.06em]" aria-live="polite">
          <span className="text-[#C2410C]">{qf.steps[state.step].label}</span>
          <span className="text-[var(--c-muted)]">{state.step + 1} / {qf.steps.length}</span>
        </div>
        <div className="flex gap-1.5">
          {qf.steps.map((s, i) => (
            <span key={s.label} className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--c-gborder-md)]">
              <span className={`block h-full rounded-full bg-[#F55E00] transition-[width] duration-500 ease-out ${i <= state.step ? 'w-full' : 'w-0'}`} />
            </span>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={state.step}
          role="group"
          aria-labelledby={questionId}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          <p id={questionId} className="mb-6 font-[family-name:var(--font-display)] text-[var(--c-hi)]" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', lineHeight: 1.1 }}>
            {qf.steps[state.step].question}
          </p>

          {state.step === 0 && (
            <div className="space-y-2.5">
              {qf.projectTypes.map((opt, i) => (
                <Chip
                  key={PROJECT_TYPE_VALUES[i]}
                  label={opt.label}
                  sub={opt.sub}
                  selected={state.projectType === PROJECT_TYPE_VALUES[i]}
                  onClick={() => choose('projectType', PROJECT_TYPE_VALUES[i])}
                />
              ))}
            </div>
          )}

          {state.step === 1 && (
            <div className="space-y-2.5">
              {qf.designStatus.map((opt, i) => (
                <Chip
                  key={DESIGN_VALUES[i]}
                  label={opt.label}
                  sub={opt.sub}
                  selected={state.hasDesign === DESIGN_VALUES[i]}
                  onClick={() => choose('hasDesign', DESIGN_VALUES[i])}
                />
              ))}
            </div>
          )}

          {state.step === 2 && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {qf.budgets.map((opt, i) => (
                <Chip
                  key={BUDGET_VALUES[i]}
                  label={opt.label}
                  sub={opt.sub}
                  selected={state.budget === BUDGET_VALUES[i]}
                  onClick={() => choose('budget', BUDGET_VALUES[i])}
                />
              ))}
            </div>
          )}

          {state.step === 3 && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {qf.timelines.map((opt, i) => (
                <Chip
                  key={TIMELINE_VALUES[i]}
                  label={opt.label}
                  sub={opt.sub}
                  selected={state.timeline === TIMELINE_VALUES[i]}
                  onClick={() => choose('timeline', TIMELINE_VALUES[i])}
                />
              ))}
            </div>
          )}

          {state.step === 4 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label={qf.fields.name} required>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    value={state.name}
                    onChange={(e) => set('name', e.target.value)}
                    placeholder={qf.placeholders.name}
                    className={inputCls}
                  />
                </Field>
                <Field label={qf.fields.company}>
                  <input
                    type="text"
                    name="company"
                    autoComplete="organization"
                    value={state.company}
                    onChange={(e) => set('company', e.target.value)}
                    placeholder={qf.placeholders.company}
                    className={inputCls}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label={qf.fields.email} required>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={state.email}
                    onChange={(e) => set('email', e.target.value)}
                    placeholder={qf.placeholders.email}
                    className={inputCls}
                  />
                </Field>
                <Field label={qf.fields.phone}>
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    value={state.phone}
                    onChange={(e) => set('phone', e.target.value)}
                    placeholder={qf.placeholders.phone}
                    className={inputCls}
                  />
                </Field>
              </div>
              <Field label={qf.fields.notes}>
                <textarea
                  rows={4}
                  name="notes"
                  value={state.notes}
                  onChange={(e) => set('notes', e.target.value)}
                  placeholder={qf.placeholders.notes}
                  className={`${inputCls} resize-none`}
                />
              </Field>

              {error && <p role="alert" className="text-sm text-[#E8003D]">{error}</p>}

              <motion.button
                type="submit"
                disabled={submitting || !state.name || !state.email}
                whileTap={{ scale: 0.98 }}
                className="btn-sunset w-full rounded-full px-6 py-4 text-[15px] font-medium text-white transition-transform disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting ? qf.buttons.submitting : qf.buttons.submit}
              </motion.button>
              <p className="text-center text-[12px] text-[var(--c-muted)]">{qf.footerNote}</p>
            </form>
          )}
        </motion.div>
      </AnimatePresence>

      {state.step < 4 && (
        <div className="mt-auto flex items-center justify-between gap-4 border-t border-[var(--c-gborder-md)] pt-5">
          <button
            type="button"
            onClick={back}
            disabled={state.step === 0}
            className="text-[14px] font-medium text-[var(--c-muted)] transition-colors hover:text-[var(--c-hi)] disabled:invisible"
          >
            {qf.buttons.back}
          </button>
          <motion.button
            type="button"
            onClick={next}
            disabled={!canNext}
            whileTap={{ scale: 0.97 }}
            className="rounded-full bg-[#C2410C] px-7 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:bg-[var(--c-gborder-md)] disabled:text-[var(--c-muted)]"
          >
            {qf.buttons.continue}
          </motion.button>
        </div>
      )}
      {state.step === 4 && (
        <button
          type="button"
          onClick={back}
          className="mt-auto pt-4 text-start text-[14px] font-medium text-[var(--c-muted)] transition-colors hover:text-[var(--c-hi)]"
        >
          {qf.buttons.back}
        </button>
      )}
    </div>
  )
}
