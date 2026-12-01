import type { Approval, Order, OrderStatus, PaymentStatus } from '@/types'
import { etaFor } from './approvals'

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  awaiting_confirmation: 'Awaiting confirmation',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  delivery_failed: 'Delivery failed',
  refund_completed: 'Refund completed',
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  reserved: 'Demo payment reserved',
  released: 'Released to merchant',
  refund_processing: 'Refund processing',
  refunded: 'Refunded',
}

/** Every legal order transition. Anything else is rejected. */
export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  awaiting_confirmation: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery', 'delivery_failed'],
  out_for_delivery: ['delivered', 'delivery_failed'],
  delivered: [],
  cancelled: ['refund_completed'],
  delivery_failed: ['refund_completed'],
  refund_completed: [],
}

export const canTransition = (from: OrderStatus, to: OrderStatus): boolean => TRANSITIONS[from].includes(to)

export const isTerminal = (s: OrderStatus): boolean => TRANSITIONS[s].length === 0
export const isActive = (o: Order): boolean => !isTerminal(o.status) && o.status !== 'cancelled' && o.status !== 'delivery_failed'
export const isFailure = (s: OrderStatus): boolean => s === 'cancelled' || s === 'delivery_failed' || s === 'refund_completed'

/** The single forward step a shopper can simulate next, if any. */
export const FORWARD_STEP: Partial<Record<OrderStatus, { to: OrderStatus; label: string; hint: string }>> = {
  awaiting_confirmation: { to: 'processing', label: 'Merchant confirms order', hint: 'Moves the order to processing.' },
  processing: { to: 'shipped', label: 'Mark as shipped', hint: 'The merchant hands the parcel to the courier.' },
  shipped: { to: 'out_for_delivery', label: 'Mark out for delivery', hint: 'The courier is on the way to you.' },
  out_for_delivery: { to: 'delivered', label: 'Confirm delivery', hint: 'Releases the reserved demo payment to the merchant.' },
}

export const FAILURE_STEPS: Partial<Record<OrderStatus, Array<{ to: OrderStatus; label: string; hint: string }>>> = {
  awaiting_confirmation: [{ to: 'cancelled', label: 'Cancel order', hint: 'Cancels and refunds the reserved demo payment.' }],
  processing: [{ to: 'cancelled', label: 'Cancel order', hint: 'Cancels and refunds the reserved demo payment.' }],
  shipped: [{ to: 'delivery_failed', label: 'Simulate delivery failure', hint: 'Marks delivery as failed and refunds the demo payment.' }],
  out_for_delivery: [{ to: 'delivery_failed', label: 'Simulate delivery failure', hint: 'Marks delivery as failed and refunds the demo payment.' }],
}

export function orderIdFor(approvalId: string): string {
  return approvalId.replace(/^APR-/, 'ORD-')
}

export function trackingCodeFor(orderId: string): string {
  return `CG-DEMO-${orderId.replace(/^ORD-/, '').slice(-6).toUpperCase()}`
}

export function createOrder(approval: Approval, now: number): Order {
  const id = orderIdFor(approval.id)
  return {
    id,
    approvalId: approval.id,
    merchantId: approval.merchantId,
    merchantName: approval.merchantName,
    items: approval.items,
    subtotal: approval.subtotal,
    deliveryFee: approval.deliveryFee,
    total: approval.total,
    status: 'awaiting_confirmation',
    paymentStatus: 'reserved',
    trackingCode: trackingCodeFor(id),
    createdAt: now,
    etaAt: etaFor(now, approval.deliveryDays),
    events: [
      { key: 'approved', at: now, note: 'You approved this purchase.' },
      { key: 'reserved', at: now, note: 'Demo payment reserved.' },
      { key: 'awaiting_confirmation', at: now, note: 'Waiting for the merchant to confirm.' },
    ],
  }
}

export type StepState = 'done' | 'current' | 'upcoming' | 'failed'

export interface TimelineStep {
  key: string
  label: string
  description: string
  state: StepState
  at?: number
}

const HAPPY: Array<{ key: string; label: string; description: string }> = [
  { key: 'approved', label: 'Purchase approved', description: 'You approved the purchase.' },
  { key: 'reserved', label: 'Demo payment reserved', description: 'Funds are held until delivery is confirmed.' },
  { key: 'awaiting_confirmation', label: 'Awaiting confirmation', description: 'The merchant is reviewing your order.' },
  { key: 'processing', label: 'Processing', description: 'The merchant is preparing your items.' },
  { key: 'shipped', label: 'Shipped', description: 'Your parcel is with the courier.' },
  { key: 'out_for_delivery', label: 'Out for delivery', description: 'Arriving soon.' },
  { key: 'delivered', label: 'Delivered', description: 'You confirmed delivery.' },
  { key: 'released', label: 'Payment released', description: 'The merchant has been paid in demo mode.' },
]

export function buildTimeline(order: Order): TimelineStep[] {
  const at = (key: string) => order.events.find((e) => e.key === key)
  const noteOf = (key: string, fallback: string) => at(key)?.note ?? fallback

  const failedKey = order.events.some((e) => e.key === 'cancelled')
    ? 'cancelled'
    : order.events.some((e) => e.key === 'delivery_failed')
      ? 'delivery_failed'
      : null

  if (!failedKey) {
    const lastDone = HAPPY.reduce((idx, s, i) => (at(s.key) ? i : idx), 0)
    return HAPPY.map((s, i) => ({
      key: s.key,
      label: s.label,
      description: at(s.key) ? noteOf(s.key, s.description) : s.description,
      at: at(s.key)?.at,
      state: i < lastDone ? 'done' : i === lastDone ? (order.status === 'delivered' || order.paymentStatus === 'released' ? 'done' : 'current') : 'upcoming',
    }))
  }

  const reached = HAPPY.filter((s) => at(s.key))
  const steps: TimelineStep[] = reached.map((s) => ({
    key: s.key,
    label: s.label,
    description: noteOf(s.key, s.description),
    at: at(s.key)?.at,
    state: 'done' as StepState,
  }))
  steps.push({
    key: failedKey,
    label: failedKey === 'cancelled' ? 'Order cancelled' : 'Delivery failed',
    description: noteOf(failedKey, failedKey === 'cancelled' ? 'The order was cancelled.' : 'The courier could not deliver.'),
    at: at(failedKey)?.at,
    state: 'failed',
  })
  const refunded = at('refund_completed')
  steps.push({
    key: 'refund_completed',
    label: 'Refund completed',
    description: refunded ? noteOf('refund_completed', '') : 'Refund is being processed in demo mode.',
    at: refunded?.at,
    state: refunded ? 'done' : 'current',
  })
  return steps
}
