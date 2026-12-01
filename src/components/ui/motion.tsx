import { useEffect, useRef, type ReactNode } from 'react'
import { animate, motion, useReducedMotion, type Variants } from 'framer-motion'

/** Shared easing so every transition in the app feels the same. */
export const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Page entrance. The reveal itself is pure CSS (`.cg-page` in index.css) so it
 * is cheap, respects reduced-motion and never leaves a transform behind.
 * Re-keying on the route replays it on every navigation.
 */
export function PageTransition({ routeKey, children }: { routeKey: string; children: ReactNode }) {
  return (
    <div key={routeKey} className="cg-page">
      {children}
    </div>
  )
}

/** Shared durations (seconds) so every transition feels related. */
export const DUR = { fast: 0.16, base: 0.24, slow: 0.45 } as const

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.03 } } }
const child: Variants = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: DUR.base + 0.04, ease: EASE } } }

export function Stagger({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'ol' | 'ul' }) {
  const Tag = motion[as]
  return (
    <Tag className={className} variants={container} initial="hidden" animate="show">
      {children}
    </Tag>
  )
}

export function StaggerItem({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'li' }) {
  const Tag = motion[as]
  return (
    <Tag className={className} variants={child}>
      {children}
    </Tag>
  )
}

/** Counts smoothly from the previous value to the new one. */
export function AnimatedNumber({ value, format = (n) => String(Math.round(n)), className }: { value: number; format?: (n: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const from = useRef(0)
  const reduce = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (reduce) {
      node.textContent = format(value)
      from.current = value
      return
    }
    const controls = animate(from.current, value, {
      duration: 0.7,
      ease: EASE,
      onUpdate: (v) => {
        node.textContent = format(v)
      },
      onComplete: () => {
        from.current = value
      },
    })
    return () => controls.stop()
  }, [value, reduce, format])

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  )
}

/** Inset track with an animated fill. */
export function ProgressBar({ value, tone = 'accent', className, label }: { value: number; tone?: 'accent' | 'success' | 'danger' | 'warning'; className?: string; label?: string }) {
  const pct = Math.max(0, Math.min(100, value))
  const color = { accent: 'bg-accent', success: 'bg-success', danger: 'bg-danger', warning: 'bg-warning' }[tone]
  return (
    <div className={`h-3 rounded-full bg-well p-[2px] shadow-inset-sm ${className ?? ''}`} role="img" aria-label={label ?? `${Math.round(pct)}%`}>
      <motion.div className={`h-full rounded-full ${color}`} initial={{ width: 0 }} animate={{ width: `${Math.max(pct, 3)}%` }} transition={{ duration: 0.7, ease: EASE }} />
    </div>
  )
}

/** Placeholder block shown while real content is being prepared. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`cg-shimmer rounded-ctl bg-well shadow-inset-sm ${className}`} aria-hidden />
}
