import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, FlaskConical, Info, Loader2, Truck } from 'lucide-react'
import { formatDateTime, formatLongDate, money } from '@/lib/format'
import { Link, useRouter } from '@/lib/router'
import { FAILURE_STEPS, FORWARD_STEP, buildTimeline, isActive } from '@/logic/orders'
import { useStore } from '@/store/AppStore'
import { ActivityStatusBadge, OrderStatusBadge, PaymentStatusBadge, StepDot, Thumb } from '@/components/ui/bits'
import { EASE, ProgressBar } from '@/components/ui/motion'
import { Button, Card, DemoTag, EmptyState, Modal, Notice, SectionTitle, cx } from '@/components/ui/primitives'
import type { Order, OrderStatus } from '@/types'

function PaymentBanner({ order }: { order: Order }) {
  const failed = order.status === 'cancelled' || order.status === 'delivery_failed'
  if (order.paymentStatus === 'reserved') return <Notice icon={Info} tone="warning">Your demo payment of <b>{money(order.total)}</b> is reserved until delivery is confirmed.</Notice>
  if (order.paymentStatus === 'released') return <Notice icon={CheckCircle2} tone="success" className="animate-pop">Delivery confirmed. {money(order.total)} was released to {order.merchantName} in demo mode.</Notice>
  if (order.paymentStatus === 'refund_processing')
    return (
      <Notice icon={failed ? AlertTriangle : Loader2} tone={failed ? 'danger' : 'warning'} className={failed ? 'animate-shake' : undefined}>
        {order.status === 'delivery_failed' ? 'Delivery failed. ' : 'Order cancelled. '}Processing your demo refund of <b>{money(order.total)}</b>...
      </Notice>
    )
  return <Notice icon={CheckCircle2} tone="success" className="animate-pop">Refund completed. {money(order.total)} is back in your demo balance.</Notice>
}

const GUIDE: Record<OrderStatus, { now: string; next: string }> = {
  awaiting_confirmation: { now: 'Waiting for the merchant', next: 'Next: the merchant confirms your order. Your demo payment is already reserved.' },
  processing: { now: 'Being prepared', next: 'Next: the merchant ships your order. You can still cancel for a full demo refund.' },
  shipped: { now: 'On its way', next: 'Next: the order goes out for delivery. Cancelling is no longer possible, but a failed delivery is refunded.' },
  out_for_delivery: { now: 'Out for delivery', next: 'Next: confirm delivery once it arrives to release the payment to the merchant.' },
  delivered: { now: 'Delivered', next: 'All done. The demo payment was released to the merchant.' },
  cancelled: { now: 'Cancelled', next: 'Your demo refund is being processed.' },
  delivery_failed: { now: 'Delivery failed', next: 'Your demo refund is being processed.' },
  refund_completed: { now: 'Refund completed', next: 'All done. The reserved amount is back in your demo balance.' },
}

export default function Tracking({ id }: { id?: string }) {
  const { state, busy, actions } = useStore()
  const { navigate } = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<{ to: 'cancelled' | 'delivery_failed'; label: string } | null>(null)

  if (state.orders.length === 0) {
    return (
      <div>
        <h1 className="mb-7 font-display text-[32px] font-semibold text-ink">Order tracking</h1>
        <EmptyState
          icon={Truck}
          title="Nothing to track yet"
          body="Once you approve a purchase, you can follow it here from confirmation to delivery."
          action={
            <Link to="/approvals" className="neu-btn neu-btn-primary">
              Go to approvals
            </Link>
          }
        />
      </div>
    )
  }

  const order = state.orders.find((o) => o.id === id) ?? (id ? undefined : state.orders.find(isActive) ?? state.orders[0])
  if (!order) {
    return (
      <EmptyState
        icon={Truck}
        title="Order not found"
        body="This order is not in your demo data."
        action={
          <Link to="/tracking" className="neu-btn neu-btn-primary">
            Track another order
          </Link>
        }
      />
    )
  }

  const working = busy.has(order.id)
  const timeline = buildTimeline(order)
  const doneSteps = timeline.filter((t) => t.state === 'done').length
  const isFailed = order.status === 'cancelled' || order.status === 'delivery_failed' || order.status === 'refund_completed'
  const progressPct = isFailed ? (order.status === 'refund_completed' ? 100 : 80) : Math.round((doneSteps / timeline.length) * 100)
  const forward = FORWARD_STEP[order.status]
  const failures = FAILURE_STEPS[order.status] ?? []
  const history = state.activity.filter((a) => a.orderId === order.id)

  const advance = async (to: Parameters<typeof actions.advanceOrder>[1]) => {
    setError(null)
    const res = await actions.advanceOrder(order.id, to)
    if (!res.ok) setError(res.error ?? 'That step is not allowed right now.')
  }

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-1.5">Order tracking</p>
          <h1 className="font-display text-[28px] font-semibold leading-tight text-ink sm:text-[32px]">Follow your order</h1>
        </div>
        <DemoTag />
      </div>

      <div className="neu-scroll -mx-1 mb-6 flex gap-3 overflow-x-auto px-1 pb-3 pt-1" role="tablist" aria-label="Orders">
        {state.orders.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={o.id === order.id}
            onClick={() => navigate(`/tracking/${o.id}`)}
            className="neu-chip !min-h-[44px] max-w-[260px]"
            aria-pressed={o.id === order.id}
          >
            <span className="truncate">{o.items[0].title}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <Thumb item={order.items[0]} />
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-semibold leading-snug text-ink">
                    {order.items.length === 1 ? order.items[0].title : `${order.items[0].title} + ${order.items.length - 1} more`}
                  </h2>
                  <p className="mt-0.5 text-[13px] text-ink-3">
                    {order.merchantName} · Tracking {order.trackingCode} (demo)
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <OrderStatusBadge status={order.status} />
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
            </div>
            <div className="neu-well mt-5 flex flex-col gap-1.5 p-4">
              <p className="eyebrow">Current status</p>
              <p className={cx('font-display text-2xl font-semibold leading-tight', isFailed ? 'text-danger-ink' : order.status === 'delivered' ? 'text-success-ink' : 'text-ink')}>{GUIDE[order.status].now}</p>
              <p className="text-sm text-ink-3">{GUIDE[order.status].next}</p>
            </div>
            <div className="mt-4">
              <PaymentBanner key={`${order.status}-${order.paymentStatus}`} order={order} />
            </div>
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-[13px] text-ink-3">
                <span>Progress</span>
                <span className="tnum font-semibold text-ink">{progressPct}%</span>
              </div>
              <ProgressBar value={progressPct} tone={isFailed ? 'danger' : order.paymentStatus === 'released' ? 'success' : 'accent'} label={`Order progress ${progressPct}%`} />
            </div>
            {isActive(order) && (
              <p className="mt-4 text-sm text-ink-3">
                Estimated delivery <span className="font-semibold text-ink">{formatLongDate(order.etaAt)}</span>
              </p>
            )}
          </Card>

          <Card className="p-6">
            <SectionTitle title="Order timeline" />
            <ol className="relative">
              {timeline.map((step, i) => (
                <li key={step.key} className="relative flex gap-4 pb-7 last:pb-0">
                  {i < timeline.length - 1 && (
                    <span className="absolute bottom-0 left-4 top-9 w-1 overflow-hidden rounded-full bg-well shadow-inset-sm" aria-hidden>
                      <motion.span
                        className={cx('block w-full rounded-full', step.state === 'failed' ? 'bg-danger' : 'bg-success')}
                        initial={{ height: 0 }}
                        animate={{ height: step.state === 'done' || step.state === 'failed' ? '100%' : '0%' }}
                        transition={{ duration: 0.5, ease: EASE, delay: i * 0.06 }}
                      />
                    </span>
                  )}
                  <StepDot state={step.state} />
                  <div className="min-w-0 pt-0.5">
                    <p className={cx('text-[15px] font-semibold', step.state === 'upcoming' ? 'text-ink-2' : step.state === 'failed' ? 'text-danger-ink' : 'text-ink')}>
                      {step.label}
                      {step.state === 'current' && <span className="ml-2 text-xs font-semibold text-accent">Current</span>}
                    </p>
                    <p className="text-[13px] leading-snug text-ink-3">{step.description}</p>
                    {step.at && <p className="tnum mt-0.5 text-xs text-ink-3">{formatDateTime(step.at)}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-2.5">
              <FlaskConical className="h-[18px] w-[18px] text-warning-ink" aria-hidden />
              <h2 className="font-display text-lg font-semibold text-ink">Simulation controls</h2>
            </div>
            <p className="mb-4 mt-1 text-[13px] text-ink-3">This is a simulation. CartGuard is not connected to a real courier, and the tracking code is a demo reference. Use these controls to move the order through its lifecycle.</p>

            {forward ? (
              <div className="space-y-3">
                <Button variant="primary" className="w-full" loading={working} icon={forward.to === 'delivered' ? CheckCircle2 : Truck} onClick={() => void advance(forward.to)}>
                  {forward.label}
                </Button>
                <p className="text-center text-xs text-ink-3">{forward.hint}</p>
                {failures.map((f) => (
                  <Button key={f.to} variant="danger" className="w-full" disabled={working} icon={AlertTriangle} onClick={() => setConfirm({ to: f.to as 'cancelled' | 'delivery_failed', label: f.label })}>
                    {f.label}
                  </Button>
                ))}
              </div>
            ) : order.paymentStatus === 'refund_processing' ? (
              <Notice icon={Loader2} tone="warning">The refund is being processed. This takes a moment.</Notice>
            ) : (
              <Notice icon={CheckCircle2} tone="success">This order is complete. No further steps are available.</Notice>
            )}
            {error && (
              <Notice tone="danger" icon={AlertTriangle} className="mt-4">
                {error}
              </Notice>
            )}
          </Card>

          <Card className="p-6">
            <SectionTitle title="Order summary" />
            <ul className="space-y-2 text-sm">
              {order.items.map((i) => (
                <li key={i.productId} className="flex justify-between gap-3">
                  <span className="text-ink-3">
                    {i.title} x {i.qty}
                  </span>
                  <span className="tnum font-semibold text-ink">{money(i.price * i.qty)}</span>
                </li>
              ))}
              <li className="flex justify-between text-ink-2">
                <span>Delivery</span>
                <span className="tnum">{order.deliveryFee === 0 ? 'Free' : money(order.deliveryFee)}</span>
              </li>
            </ul>
            <div className="neu-divider my-4" />
            <div className="flex items-baseline justify-between">
              <span className="font-semibold text-ink">Total</span>
              <span className="tnum font-display text-xl font-semibold text-ink">{money(order.total)}</span>
            </div>
          </Card>

          <Card className="p-6">
            <SectionTitle title="Transaction history" />
            {history.length === 0 ? (
              <p className="text-sm text-ink-3">No entries yet.</p>
            ) : (
              <ul className="space-y-3">
                {history.map((h) => (
                  <li key={h.id} className="neu-well-sm p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">{h.title}</p>
                      <ActivityStatusBadge status={h.status} />
                    </div>
                    <p className="tnum mt-1 text-xs text-ink-3">
                      {formatDateTime(h.at)}
                      {h.amount ? ` · ${money(h.amount)}` : ''}
                      {h.reference ? ` · ${h.reference}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.label ?? ''}
        footer={
          <>
            <Button onClick={() => setConfirm(null)}>Keep order</Button>
            <Button
              variant="primary"
              onClick={() => {
                const to = confirm?.to
                setConfirm(null)
                if (to) void advance(to)
              }}
            >
              Confirm and refund
            </Button>
          </>
        }
      >
        {confirm?.to === 'cancelled'
          ? 'The order will be cancelled and your reserved demo payment will be refunded.'
          : 'Delivery will be marked as failed and your reserved demo payment will be refunded.'}
      </Modal>
    </div>
  )
}
