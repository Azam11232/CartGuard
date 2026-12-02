import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Check, Star, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ApprovalStatus, ActivityStatus, Availability, ArtKind, Order, OrderStatus, PaymentStatus, Product } from '@/types'
import type { ProductPhoto } from '@/data/photos'
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL, buildTimeline } from '@/logic/orders'
import { ProductImage } from '@/components/ProductImage'
import { AnimatedNumber, EASE } from './motion'
import { Badge, IconTile, cx, type Tone } from './primitives'

/* ---------- Brand ---------- */

export function LogoMark({ size = 40, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-ctl',
        onDark ? 'bg-accent shadow-[0_6px_14px_-4px_rgba(66,99,223,0.7),inset_0_1px_0_rgba(255,255,255,0.25)]' : 'bg-surface shadow-raised-sm',
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 32 32" width={size * 0.62} height={size * 0.62} fill="none">
        <path d="M16 3 L27 7 V15 C27 21.5 22.4 26.3 16 29 C9.6 26.3 5 21.5 5 15 V7 Z" fill={onDark ? '#fff' : '#4263DF'} />
        <path d="M10.5 12.5 H12.4 L14 18.5 H20.4 L21.8 14 H13" stroke={onDark ? '#4263DF' : '#fff'} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="15" cy="21.2" r="1.15" fill={onDark ? '#4263DF' : '#fff'} />
        <circle cx="19.6" cy="21.2" r="1.15" fill={onDark ? '#4263DF' : '#fff'} />
      </svg>
    </span>
  )
}

export function Wordmark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={cx('flex items-center gap-3', className)}>
      <LogoMark onDark={onDark} />
      <span className={cx('font-display text-[22px] font-bold leading-none tracking-[-0.03em]', onDark ? 'text-white' : 'text-ink')}>
        Cart<span className={onDark ? 'text-[#8FA6FF]' : 'text-accent'}>Guard</span>
      </span>
    </span>
  )
}

/* ---------- Status ---------- */

const ORDER_TONE: Record<OrderStatus, Tone> = {
  awaiting_confirmation: 'warning',
  processing: 'accent',
  shipped: 'accent',
  out_for_delivery: 'accent',
  delivered: 'success',
  cancelled: 'danger',
  delivery_failed: 'danger',
  refund_completed: 'neutral',
}
export const orderTone = (s: OrderStatus): Tone => ORDER_TONE[s]

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={ORDER_TONE[status]}>{ORDER_STATUS_LABEL[status]}</Badge>
}

const PAY_TONE: Record<PaymentStatus, Tone> = { reserved: 'warning', released: 'success', refund_processing: 'warning', refunded: 'neutral' }
export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={PAY_TONE[status]}>{PAYMENT_STATUS_LABEL[status]}</Badge>
}

const APPROVAL_TONE: Record<ApprovalStatus, [Tone, string]> = {
  pending: ['warning', 'Awaiting your approval'],
  approved: ['success', 'Approved'],
  rejected: ['danger', 'Rejected'],
  cancelled: ['neutral', 'Cancelled'],
}
export function ApprovalStatusBadge({ status }: { status: ApprovalStatus }) {
  const [tone, label] = APPROVAL_TONE[status]
  return <Badge tone={tone}>{label}</Badge>
}

const ACT_TONE: Record<ActivityStatus, [Tone, string]> = { completed: ['success', 'Completed'], pending: ['warning', 'Pending'], declined: ['danger', 'Declined'] }
export function ActivityStatusBadge({ status }: { status: ActivityStatus }) {
  const [tone, label] = ACT_TONE[status]
  return <Badge tone={tone}>{label}</Badge>
}

const AVAIL: Record<Availability, [Tone, string]> = { in_stock: ['success', 'In stock'], low_stock: ['warning', 'Low stock'], out_of_stock: ['danger', 'Out of stock'] }
export function AvailabilityBadge({ product }: { product: Pick<Product, 'availability' | 'stock'> }) {
  const [tone, label] = AVAIL[product.availability]
  return <Badge tone={tone}>{product.availability === 'low_stock' ? `Only ${product.stock} left` : label}</Badge>
}

/* ---------- Product bits ---------- */

interface ThumbItem {
  productId?: string
  id?: string
  title: string
  art: ArtKind
  tone: string
  photo?: ProductPhoto
}

/** Small framed product photo used in lists. */
export function Thumb({ item, size = 'md' }: { item: ThumbItem; size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'sm' ? 'h-14 w-14' : size === 'lg' ? 'h-24 w-24' : 'h-[76px] w-[76px]'
  return (
    <span className={cx('neu-well-sm inline-block shrink-0 overflow-hidden !rounded-ctl p-1', dim)}>
      <span className="block h-full w-full overflow-hidden rounded-[12px]">
        <ProductImage productId={item.productId ?? item.id ?? ''} title={item.title} art={item.art} tone={item.tone} photo={item.photo} />
      </span>
    </span>
  )
}

export function Rating({ value, reviews }: { value: number; reviews?: number }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1 text-[13px] text-ink-3">
      <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden />
      <span className="tnum font-semibold text-ink">{value.toFixed(1)}</span>
      {reviews !== undefined && <span className="tnum">({reviews.toLocaleString('en-IN')})</span>}
      <span className="rounded-full bg-well px-1.5 py-px text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-3 shadow-inset-sm">demo</span>
    </span>
  )
}

interface StatProps {
  icon: LucideIcon
  label: string
  value?: ReactNode
  hint?: string
  tone?: Tone
  /** Numeric value to count up to (overrides `value`). */
  count?: number
  format?: (n: number) => string
}

export function StatCard({ icon, label, value, hint, tone = 'accent', count, format }: StatProps) {
  return (
    <div className="neu-card neu-lift flex items-start gap-4 p-5">
      <IconTile icon={icon} tone={tone} />
      <div className="min-w-0">
        <p className="eyebrow">{label}</p>
        <p className="tnum mt-1.5 truncate font-display text-[27px] font-semibold leading-none text-ink">
          {count !== undefined ? <AnimatedNumber value={count} format={format} /> : value}
        </p>
        {hint && <p className="mt-2 text-[13px] leading-snug text-ink-3">{hint}</p>}
      </div>
    </div>
  )
}

/* ---------- Order visuals ---------- */

/** Compact segmented progress for an order, shown in lists. Segments fill in sequence. */
export function MiniProgress({ order }: { order: Order }) {
  const steps = buildTimeline(order)
  return (
    <div className="flex items-center gap-1.5" role="img" aria-label={`Order progress: ${ORDER_STATUS_LABEL[order.status]}`}>
      {steps.map((s, i) => (
        <span key={s.key} className="h-2 flex-1 overflow-hidden rounded-full bg-well shadow-inset-sm">
          <motion.span
            className={cx(
              'block h-full rounded-full',
              s.state === 'failed' ? 'bg-danger' : s.state === 'current' ? 'bg-accent/55' : 'bg-accent',
            )}
            initial={{ width: 0 }}
            animate={{ width: s.state === 'upcoming' ? 0 : '100%' }}
            transition={{ duration: 0.45, ease: EASE, delay: i * 0.05 }}
          />
        </span>
      ))}
    </div>
  )
}

export function StepDot({ state }: { state: 'done' | 'current' | 'upcoming' | 'failed' }) {
  return (
    <motion.span
      key={state}
      initial={{ scale: state === 'done' || state === 'failed' ? 0.7 : 1 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.3, ease: EASE }}
      className={cx(
        'relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
        state === 'upcoming' ? 'bg-well shadow-inset-sm' : 'shadow-raised-sm',
        state === 'done' && 'bg-success-solid text-white',
        state === 'current' && 'bg-surface text-accent',
        state === 'failed' && 'bg-danger-solid text-white',
      )}
    >
      {state === 'done' && <Check className="h-[18px] w-[18px]" aria-hidden />}
      {state === 'failed' && <X className="h-[18px] w-[18px]" aria-hidden />}
      {state === 'current' && (
        <>
          <span className="absolute inset-[5px] rounded-full bg-accent/15" aria-hidden />
          <span className="h-3 w-3 rounded-full bg-accent" aria-hidden />
        </>
      )}
      {state === 'upcoming' && <span className="h-2 w-2 rounded-full bg-ink-2/50" aria-hidden />}
    </motion.span>
  )
}
