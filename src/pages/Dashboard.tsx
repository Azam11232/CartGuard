import { ArrowRight, Check, ClipboardCheck, History, Lock, Package, ShieldCheck, ShoppingBag, Truck, Undo2, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ActivityType } from '@/types'
import { money, plural, timeAgo, welcomeLine, formatLongDate } from '@/lib/format'
import { Link } from '@/lib/router'
import { isActive } from '@/logic/orders'
import { useStore } from '@/store/AppStore'
import { ActivityStatusBadge, LogoMark, MiniProgress, OrderStatusBadge, StatCard, Thumb } from '@/components/ui/bits'
import { AnimatedNumber, ProgressBar, Stagger, StaggerItem } from '@/components/ui/motion'
import { Card, DemoTag, EmptyState, IconTile, SectionTitle, cx, type Tone } from '@/components/ui/primitives'

const ACT_ICON: Record<ActivityType, LucideIcon> = { approval: ClipboardCheck, order: Package, payment: Lock, delivery: Truck, refund: Undo2 }

const QUICK: Array<{ to: string; label: string; hint: string; icon: LucideIcon }> = [
  { to: '/shop', label: 'Smart Shop', hint: 'Ask for picks within your budget', icon: ShoppingBag },
  { to: '/approvals', label: 'Approvals', hint: 'Review purchase requests', icon: ClipboardCheck },
  { to: '/tracking', label: 'Track orders', hint: 'Follow every delivery', icon: Truck },
  { to: '/wallet', label: 'Demo wallet', hint: 'Balance and refunds', icon: Wallet },
]

interface Stage {
  label: string
  count: number
  icon: LucideIcon
  tone: Tone
}

function Lifecycle({ stages }: { stages: Stage[] }) {
  const reached = Math.max(-1, ...stages.map((s, i) => (s.count > 0 ? i : -1)))
  return (
    <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6 xl:gap-2">
      {stages.map((s, i) => {
        const on = s.count > 0
        return (
          <li key={s.label} className="relative flex flex-col items-center text-center">
            {i < stages.length - 1 && (
              <span className="absolute left-[calc(50%+34px)] right-[calc(-50%+34px)] top-7 hidden h-1 rounded-full bg-well shadow-inset-sm xl:block" aria-hidden>
                <span className={cx('block h-full rounded-full bg-accent transition-all duration-700', i < reached ? 'w-full' : 'w-0')} />
              </span>
            )}
            <span
              className={cx(
                'relative flex h-14 w-14 items-center justify-center rounded-full transition-all duration-300',
                on ? 'bg-surface shadow-raised' : 'bg-well shadow-inset-sm',
                on ? (s.tone === 'success' ? 'text-success-ink' : s.tone === 'warning' ? 'text-warning-ink' : 'text-accent') : 'text-ink-2',
              )}
            >
              <s.icon className="h-6 w-6" aria-hidden />
              {on && <span className="tnum absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-accent-solid px-1 text-xs font-bold text-white shadow-raised-xs">{s.count}</span>}
            </span>
            <p className={cx('mt-3 text-[13px] font-semibold leading-tight', on ? 'text-ink' : 'text-ink-3')}>{s.label}</p>
            <p className="tnum text-xs text-ink-3">Step {i + 1}</p>
          </li>
        )
      })}
    </ol>
  )
}

export default function Dashboard() {
  const { state, wallet } = useStore()
  const active = state.orders.filter(isActive)
  const pending = state.approvals.filter((a) => a.status === 'pending')
  const protectedValue = state.orders.reduce((s, o) => s + o.total, 0)
  const nextEta = active.length ? Math.min(...active.map((o) => o.etaAt)) : null
  const share = wallet.balance > 0 ? (wallet.reserved / wallet.balance) * 100 : 0

  const stages: Stage[] = [
    { label: 'Awaiting approval', count: pending.length, icon: ClipboardCheck, tone: 'warning' },
    { label: 'Payment reserved', count: state.orders.filter((o) => o.status === 'awaiting_confirmation').length, icon: Lock, tone: 'warning' },
    { label: 'Processing', count: state.orders.filter((o) => o.status === 'processing').length, icon: Package, tone: 'accent' },
    { label: 'On the way', count: state.orders.filter((o) => o.status === 'shipped' || o.status === 'out_for_delivery').length, icon: Truck, tone: 'accent' },
    { label: 'Delivered', count: state.orders.filter((o) => o.status === 'delivered').length, icon: ShieldCheck, tone: 'success' },
    { label: 'Payment released', count: state.orders.filter((o) => o.paymentStatus === 'released').length, icon: Wallet, tone: 'success' },
  ]

  const summary = [
    { label: 'Reserved', value: wallet.reserved, tone: 'warning' as const, icon: Lock },
    { label: 'Released to merchants', value: wallet.released, tone: 'success' as const, icon: Check },
    { label: 'Refunded', value: wallet.refunded, tone: 'accent' as const, icon: Undo2 },
  ]
  const summaryTotal = Math.max(1, wallet.reserved + wallet.released + wallet.refunded)

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="neu-card relative overflow-hidden p-6 sm:p-8" aria-label="Welcome">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-accent/[0.07]" aria-hidden />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <LogoMark size={36} />
              <DemoTag />
            </div>
            <h1 className="font-display text-[30px] font-semibold leading-[1.1] text-ink sm:text-[40px]">{welcomeLine(state.settings.displayName)}</h1>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-2">
              {pending.length > 0
                ? `You have ${plural(pending.length, 'purchase')} waiting for your approval. `
                : 'No purchases are waiting on you. '}
              {active.length > 0 ? `${plural(active.length, 'order')} ${active.length === 1 ? 'is' : 'are'} on the way${nextEta ? `, next due ${formatLongDate(nextEta)}` : ''}.` : 'Find something new and your payment stays protected until it arrives.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/shop" className="neu-btn neu-btn-primary">
                <ShoppingBag className="h-4 w-4" aria-hidden />
                Start shopping
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link to={pending.length ? '/approvals' : '/orders'} className="neu-btn">
                {pending.length ? 'Review approvals' : 'View protected orders'}
              </Link>
            </div>
          </div>

          <div className="neu-well p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow">Protected until delivery</p>
              <ShieldCheck className="h-5 w-5 text-accent" aria-hidden />
            </div>
            <p className="tnum mt-2 font-display text-[38px] font-semibold leading-none text-ink">
              <AnimatedNumber value={wallet.reserved} format={money} />
            </p>
            <p className="mt-2 text-[13px] text-ink-3">
              <span className="tnum font-semibold text-ink">{money(wallet.available)}</span> available of <span className="tnum">{money(wallet.balance)}</span> demo balance
            </p>
            <ProgressBar className="mt-4" value={share} tone="warning" label={`${Math.round(share)}% of your demo balance is reserved`} />
          </div>
        </div>
      </section>

      {pending.length > 0 && (
        <Link to={pending.length === 1 ? `/approvals/${pending[0].id}` : '/approvals'} className="neu-focus group block rounded-card">
          <div className="neu-lift flex flex-col gap-4 rounded-card bg-surface p-5 shadow-raised ring-2 ring-warning/40 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-warning/15 text-warning-ink shadow-inset-sm">
              <ClipboardCheck className="h-6 w-6" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-semibold text-ink">
                {plural(pending.length, 'purchase')} waiting for your decision
              </p>
              <p className="text-sm text-ink-3">
                Totalling <span className="tnum font-semibold text-ink">{money(pending.reduce((s, a) => s + a.total, 0))}</span>. Nothing is reserved until you approve.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent">
              Review now
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden />
            </span>
          </div>
        </Link>
      )}

      {/* Stats */}
      <Stagger className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <StatCard icon={ShieldCheck} tone="success" label="Protected purchases" count={state.orders.length} hint={`${money(protectedValue)} total value`} />
        </StaggerItem>
        <StaggerItem>
          <StatCard icon={Truck} label="Active orders" count={active.length} hint={active.length ? 'On their way to you' : 'Nothing in transit'} />
        </StaggerItem>
        <StaggerItem>
          <StatCard icon={ClipboardCheck} tone="warning" label="Pending approvals" count={pending.length} hint={pending.length ? 'Waiting for your decision' : 'All caught up'} />
        </StaggerItem>
        <StaggerItem>
          <StatCard icon={Lock} tone="warning" label="Protected balance" count={wallet.reserved} format={money} hint={`${money(wallet.available)} available (demo)`} />
        </StaggerItem>
      </Stagger>

      {/* Lifecycle and protection summary */}
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card className="p-6">
          <SectionTitle title="Purchase lifecycle" hint="Where your orders are right now" />
          <Lifecycle stages={stages} />
        </Card>
        <Card className="p-6">
          <SectionTitle title="Protection summary" hint="Simulated funds by outcome" />
          <ul className="space-y-4">
            {summary.map((r) => (
              <li key={r.label}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2.5 font-semibold text-ink">
                    <IconTile icon={r.icon} tone={r.tone} />
                    {r.label}
                  </span>
                  <span className="tnum font-display text-base font-semibold text-ink">{money(r.value)}</span>
                </div>
                <ProgressBar value={(r.value / summaryTotal) * 100} tone={r.tone === 'accent' ? 'accent' : r.tone} label={`${r.label}: ${money(r.value)}`} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Orders and activity */}
      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="p-6">
          <SectionTitle
            title="Active orders"
            action={
              <Link to="/orders" className="neu-btn neu-btn-sm">
                All orders
              </Link>
            }
          />
          {active.length === 0 ? (
            <EmptyState
              icon={Truck}
              title="No active orders"
              body="Approved purchases that are still on their way show up here."
              action={
                <Link to="/shop" className="neu-btn neu-btn-primary neu-btn-sm">
                  Find a product
                </Link>
              }
            />
          ) : (
            <ul className="space-y-4">
              {active.slice(0, 3).map((o) => (
                <li key={o.id}>
                  <Link to={`/tracking/${o.id}`} className="neu-focus neu-well-sm block rounded-ctl p-4 transition-transform duration-150 hover:-translate-y-0.5">
                    <div className="flex items-center gap-3.5">
                      <Thumb item={o.items[0]} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{o.items[0].title}</p>
                        <p className="tnum text-xs text-ink-3">
                          {o.merchantName} · {money(o.total)} · due {formatLongDate(o.etaAt)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <div className="mt-3">
                      <MiniProgress order={o} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <SectionTitle
            title="Recent activity"
            action={
              <Link to="/activity" className="neu-btn neu-btn-sm">
                <History className="h-4 w-4" aria-hidden />
                View all
              </Link>
            }
          />
          {state.activity.length === 0 ? (
            <EmptyState icon={History} title="No activity yet" body="Approvals, payments and deliveries are listed here as they happen." />
          ) : (
            <Stagger as="ul" className="space-y-3">
              {state.activity.slice(0, 5).map((a) => {
                const target = a.orderId ? `/tracking/${a.orderId}` : a.approvalId ? `/approvals/${a.approvalId}` : null
                const row = (
                  <div className="neu-well-sm flex items-start gap-3 p-3.5">
                    <IconTile icon={ACT_ICON[a.type]} tone={a.status === 'completed' ? 'success' : a.status === 'pending' ? 'warning' : 'danger'} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-ink">{a.title}</p>
                        <ActivityStatusBadge status={a.status} />
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-[13px] text-ink-3">{a.detail}</p>
                      <p className="tnum mt-1 text-xs text-ink-3">
                        {timeAgo(a.at)}
                        {a.amount !== undefined ? ` · ${money(a.amount)}` : ''}
                      </p>
                    </div>
                  </div>
                )
                return (
                  <StaggerItem as="li" key={a.id}>
                    {target ? (
                      <Link to={target} className="neu-focus block rounded-ctl transition-transform duration-150 hover:-translate-y-0.5">
                        {row}
                      </Link>
                    ) : (
                      row
                    )}
                  </StaggerItem>
                )
              })}
            </Stagger>
          )}
        </Card>
      </div>

      {/* Quick actions */}
      <section aria-label="Quick actions">
        <SectionTitle title="Quick actions" />
        <Stagger className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK.map((q) => (
            <StaggerItem key={q.to}>
              <Link to={q.to} className="neu-card neu-lift neu-focus group flex h-full items-center gap-4 p-5">
                <IconTile icon={q.icon} />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[16px] font-semibold text-ink">{q.label}</span>
                  <span className="block text-[13px] leading-snug text-ink-3">{q.hint}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-ink-2 transition-transform duration-150 group-hover:translate-x-1 group-hover:text-accent" aria-hidden />
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </div>
  )
}
