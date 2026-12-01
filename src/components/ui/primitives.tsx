import { useEffect, useRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Loader2, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { EASE } from './motion'

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/* ---------- Surfaces ---------- */

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('neu-card', className)} {...rest} />
}


/* ---------- Buttons ---------- */

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'danger' | 'success'
  size?: 'md' | 'sm'
  loading?: boolean
  icon?: LucideIcon
}

export function Button({ variant = 'default', size = 'md', loading, icon: Icon, className, children, disabled, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        'neu-btn',
        variant === 'primary' && 'neu-btn-primary',
        variant === 'danger' && 'neu-btn-danger',
        variant === 'success' && 'neu-btn-success',
        size === 'sm' && 'neu-btn-sm',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="cg-spin h-4 w-4" aria-hidden /> : Icon ? <Icon className="h-4 w-4" aria-hidden /> : null}
      {children}
    </button>
  )
}

export function IconButton({ icon: Icon, label, className, ...rest }: { icon: LucideIcon; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={label} title={label} className={cx('neu-icon-btn', className)} {...rest}>
      <Icon className="h-[18px] w-[18px]" aria-hidden />
    </button>
  )
}

export function Chip({ active, children, className, ...rest }: { active?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-pressed={!!active} className={cx('neu-chip', className)} {...rest}>
      {children}
    </button>
  )
}

/* ---------- Badges ---------- */

export type Tone = 'success' | 'warning' | 'danger' | 'accent' | 'neutral'

export const TONE_TEXT: Record<Tone, string> = {
  success: 'text-success-ink',
  warning: 'text-warning-ink',
  danger: 'text-danger-ink',
  accent: 'text-accent',
  neutral: 'text-ink-3',
}
export const TONE_DOT: Record<Tone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  accent: 'bg-accent',
  neutral: 'bg-ink-2',
}

export function Badge({ tone = 'neutral', children, dot = true, className }: { tone?: Tone; children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cx('neu-badge', TONE_TEXT[tone], className)}>
      {dot && <span className={cx('h-2 w-2 rounded-full', TONE_DOT[tone])} aria-hidden />}
      {children}
    </span>
  )
}

export function DemoTag({ className }: { className?: string }) {
  return (
    <span className={cx('neu-badge font-display tracking-[0.08em] text-warning-ink', className)}>
      <span className="h-2 w-2 rounded-full bg-warning" aria-hidden />
      DEMO MODE
    </span>
  )
}

/* ---------- Layout bits ---------- */

export function PageHeader({ title, subtitle, actions, eyebrow }: { title: string; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: string }) {
  return (
    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="eyebrow mb-2 flex items-center gap-2">
            <span className="h-1.5 w-5 rounded-full bg-accent" aria-hidden />
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-[28px] font-semibold leading-tight text-ink sm:text-[34px]">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-2">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  )
}

export function SectionTitle({ title, action, hint }: { title: string; action?: ReactNode; hint?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
        {hint && <p className="text-[13px] text-ink-3">{hint}</p>}
      </div>
      {action}
    </div>
  )
}

export function IconTile({ icon: Icon, tone = 'accent', size = 'md' }: { icon: LucideIcon; tone?: Tone; size?: 'md' | 'lg' }) {
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-surface shadow-raised-sm',
        size === 'lg' ? 'h-14 w-14' : 'h-11 w-11',
        TONE_TEXT[tone],
      )}
    >
      <Icon className={size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'} aria-hidden />
    </span>
  )
}

export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body: string; action?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="neu-well flex flex-col items-center px-6 py-10 text-center sm:py-12"
    >
      <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-well shadow-inset" aria-hidden>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-accent shadow-raised">
          <Icon className="h-7 w-7" />
        </span>
      </span>
      <h3 className="mt-5 font-display text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-sm text-[15px] text-ink-2">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  )
}

export function Notice({ tone = 'neutral', icon: Icon, children, className }: { tone?: Tone; icon?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('neu-well-sm flex items-start gap-3 px-4 py-3.5 text-sm leading-relaxed', className)}>
      {Icon && <Icon className={cx('mt-0.5 h-[18px] w-[18px] shrink-0', TONE_TEXT[tone])} aria-hidden />}
      <div className="min-w-0 text-ink">{children}</div>
    </div>
  )
}

/* ---------- Modal ---------- */

export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="overlay"
          className="fixed inset-0 z-[60] flex items-end justify-center bg-navy/40 p-4 backdrop-blur-[2px] sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={onClose}
        >
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onMouseDown={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="neu-card w-full max-w-md p-6 outline-none"
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="neu-icon-btn !h-9 !w-9">
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div className="text-[15px] leading-relaxed text-ink-2">{children}</div>
            {footer && <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
