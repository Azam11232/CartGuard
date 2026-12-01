import { useState } from 'react'
import { Lock, ShieldCheck, Truck, Undo2, Wallet } from 'lucide-react'
import { formatDate, money, plural } from '@/lib/format'
import { Link } from '@/lib/router'
import { isActive } from '@/logic/orders'
import { useStore } from '@/store/AppStore'
import { MiniProgress, OrderStatusBadge, PaymentStatusBadge, StatCard, Thumb } from '@/components/ui/bits'
import { Stagger, StaggerItem } from '@/components/ui/motion'
import { Chip, EmptyState, PageHeader } from '@/components/ui/primitives'

type Filter = 'all' | 'active' | 'released' | 'refunded'

export default function Orders() {
  const { state, wallet } = useStore()
  const [filter, setFilter] = useState<Filter>('all')

  const list = state.orders.filter((o) => {
    if (filter === 'active') return isActive(o)
    if (filter === 'released') return o.paymentStatus === 'released'
    if (filter === 'refunded') return o.paymentStatus === 'refunded' || o.paymentStatus === 'refund_processing'
    return true
  })

  return (
    <div>
      <PageHeader
        eyebrow="Protected Orders"
        title="Orders with payment protection"
        subtitle="Every order's demo payment is reserved until delivery is confirmed, then released to the merchant or refunded."
      />

      <div className="mb-8 grid gap-5 sm:grid-cols-3">
        <StatCard icon={Lock} tone="warning" label="Reserved now" count={wallet.reserved} format={money} hint="Held until delivery is confirmed" />
        <StatCard icon={Wallet} tone="success" label="Released to merchants" count={wallet.released} format={money} hint="After confirmed delivery" />
        <StatCard icon={Undo2} label="Refunded" count={wallet.refunded} format={money} hint="Returned to your demo balance" />
      </div>

      <div className="mb-6 flex flex-wrap gap-3" role="group" aria-label="Order filter">
        {(
          [
            ['all', `All (${state.orders.length})`],
            ['active', 'In progress'],
            ['released', 'Payment released'],
            ['refunded', 'Refunds'],
          ] as Array<[Filter, string]>
        ).map(([key, label]) => (
          <Chip key={key} active={filter === key} onClick={() => setFilter(key)}>
            {label}
          </Chip>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={state.orders.length === 0 ? 'No protected orders yet' : 'No orders in this view'}
          body={state.orders.length === 0 ? 'Approve a purchase and its order appears here with payment protection.' : 'Try another filter.'}
          action={
            <Link to="/shop" className="neu-btn neu-btn-primary">
              Browse Smart Shop
            </Link>
          }
        />
      ) : (
        <Stagger key={filter} className="space-y-5">
          {list.map((o) => (
            <StaggerItem key={o.id}>
              <article className="neu-card p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <Thumb item={o.items[0]} size="lg" />
                    <div className="min-w-0">
                      <p className="truncate font-display text-[17px] font-semibold text-ink">{o.items.length === 1 ? o.items[0].title : `${o.items[0].title} + ${o.items.length - 1} more`}</p>
                      <p className="mt-0.5 text-[13px] text-ink-3">
                        {o.merchantName} · {plural(o.items.reduce((n, i) => n + i.qty, 0), 'item')} · Ordered {formatDate(o.createdAt)}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <OrderStatusBadge status={o.status} />
                        <PaymentStatusBadge status={o.paymentStatus} />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <p className="tnum font-display text-2xl font-semibold text-ink">{money(o.total)}</p>
                    <Link to={`/tracking/${o.id}`} className="neu-btn neu-btn-sm">
                      <Truck className="h-4 w-4" aria-hidden />
                      Track order
                    </Link>
                  </div>
                </div>
                <div className="neu-well-sm mt-4 p-3.5">
                  <MiniProgress order={o} />
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  )
}
