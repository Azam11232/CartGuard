import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Lock, Plus, Receipt, Undo2 } from 'lucide-react'
import { formatDateTime, money } from '@/lib/format'
import { Link } from '@/lib/router'
import { AnimatedNumber, EASE } from '@/components/ui/motion'
import { motion } from 'framer-motion'
import { useStore } from '@/store/AppStore'
import { OrderStatusBadge, PaymentStatusBadge, StatCard, Thumb } from '@/components/ui/bits'
import { Button, Card, Chip, DemoTag, EmptyState, IconTile, Notice, PageHeader, SectionTitle } from '@/components/ui/primitives'

type Tab = 'purchases' | 'released' | 'refunds'

export default function Wallet() {
  const { state, wallet, actions } = useStore()
  const [tab, setTab] = useState<Tab>('purchases')

  const released = state.activity.filter((a) => a.type === 'payment' && a.title === 'Payment released to merchant')
  const refunds = state.activity.filter((a) => a.type === 'refund')

  return (
    <div>
      <PageHeader
        eyebrow="Wallet & Protection"
        title="Demo wallet"
        subtitle="A simulated balance that shows how CartGuard holds, releases and refunds payments."
        actions={
          <>
            <DemoTag />
            <Button variant="primary" icon={Plus} onClick={() => actions.topUp(10000)}>
              Add {money(10000)} demo funds
            </Button>
          </>
        }
      />

      <Notice icon={Lock} tone="warning" className="mb-6">
        Everything on this page is simulated. No real money, payment gateway, crypto wallet or blockchain transaction is involved.
      </Notice>

      <Card className="mb-8 p-6 sm:p-7">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
          <div>
            <p className="eyebrow">Demo balance</p>
            <p className="tnum mt-2 font-display text-[44px] font-semibold leading-none text-ink">
              <AnimatedNumber value={wallet.balance} format={money} />
            </p>
            <p className="mt-2 text-sm text-ink-3">Total simulated funds in your demo wallet</p>
          </div>
          <div>
            <div className="flex h-5 overflow-hidden rounded-full bg-well p-[3px] shadow-inset" role="img" aria-label={`${money(wallet.reserved)} reserved, ${money(wallet.available)} available`}>
              <motion.div className="h-full rounded-l-full bg-warning" initial={{ width: 0 }} animate={{ width: `${wallet.balance > 0 ? (wallet.reserved / wallet.balance) * 100 : 0}%` }} transition={{ duration: 0.7, ease: EASE }} />
              <motion.div className="h-full flex-1 rounded-r-full bg-success" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <IconTile icon={Lock} tone="warning" />
                <div>
                  <p className="eyebrow">Reserved</p>
                  <p className="tnum font-display text-xl font-semibold text-ink">
                    <AnimatedNumber value={wallet.reserved} format={money} />
                  </p>
                  <p className="text-xs text-ink-3">Held until delivery</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <IconTile icon={Receipt} tone="success" />
                <div>
                  <p className="eyebrow">Available</p>
                  <p className="tnum font-display text-xl font-semibold text-ink">
                    <AnimatedNumber value={wallet.available} format={money} />
                  </p>
                  <p className="text-xs text-ink-3">Free to spend</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="mb-8 grid gap-5 sm:grid-cols-2">
        <StatCard icon={ArrowUpRight} tone="success" label="Released to merchants" count={wallet.released} format={money} hint="After confirmed delivery" />
        <StatCard icon={Undo2} label="Refunded" count={wallet.refunded} format={money} hint="Returned to your demo balance" />
      </div>

      <div className="mb-6 flex flex-wrap gap-3" role="group" aria-label="Wallet history">
        <Chip active={tab === 'purchases'} onClick={() => setTab('purchases')}>
          Purchase history ({state.orders.length})
        </Chip>
        <Chip active={tab === 'released'} onClick={() => setTab('released')}>
          Released payments ({released.length})
        </Chip>
        <Chip active={tab === 'refunds'} onClick={() => setTab('refunds')}>
          Refund records ({refunds.length})
        </Chip>
      </div>

      <Card className="p-6">
        {tab === 'purchases' && (
          <>
            <SectionTitle title="Purchase history" />
            {state.orders.length === 0 ? (
              <EmptyState icon={Receipt} title="No purchases yet" body="Approved purchases appear here with their payment status." />
            ) : (
              <ul className="space-y-3">
                {state.orders.map((o) => (
                  <li key={o.id}>
                    <Link to={`/tracking/${o.id}`} className="neu-focus neu-well-sm flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Thumb item={o.items[0]} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">{o.items[0].title}{o.items.length > 1 ? ` + ${o.items.length - 1} more` : ''}</p>
                          <p className="tnum text-xs text-ink-3">{o.merchantName} · {formatDateTime(o.createdAt)}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <OrderStatusBadge status={o.status} />
                        <PaymentStatusBadge status={o.paymentStatus} />
                        <span className="tnum min-w-[72px] text-right font-display text-base font-semibold text-ink">{money(o.total)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab !== 'purchases' && (
          <>
            <SectionTitle title={tab === 'released' ? 'Released payments' : 'Refund records'} />
            {(tab === 'released' ? released : refunds).length === 0 ? (
              <EmptyState
                icon={tab === 'released' ? ArrowUpRight : Undo2}
                title={tab === 'released' ? 'No payments released yet' : 'No refunds yet'}
                body={tab === 'released' ? 'Payments are released to the merchant after you confirm delivery.' : 'Refunds appear here when an order is cancelled or delivery fails.'}
              />
            ) : (
              <ul className="space-y-3">
                {(tab === 'released' ? released : refunds).map((a) => (
                  <li key={a.id} className="neu-well-sm flex items-center gap-3 p-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface shadow-raised-xs">
                      {tab === 'released' ? <ArrowUpRight className="h-[18px] w-[18px] text-ink-3" aria-hidden /> : <ArrowDownLeft className="h-[18px] w-[18px] text-success-ink" aria-hidden />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">{a.title}</p>
                      <p className="tnum truncate text-xs text-ink-3">
                        {formatDateTime(a.at)}
                        {a.reference ? ` · ${a.reference}` : ''}
                      </p>
                    </div>
                    <p className="tnum font-display text-base font-semibold text-ink">{a.amount ? money(a.amount) : ''}</p>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Card>
    </div>
  )
}
