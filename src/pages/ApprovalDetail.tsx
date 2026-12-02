import { useState } from 'react'
import { AlertTriangle, ArrowLeft, CalendarClock, CheckCircle2, ClipboardCheck, LockKeyhole, Store, Undo2, X } from 'lucide-react'
import { catalogMerchant, catalogProducts } from '@/data/catalog'
import { formatLongDate, money } from '@/lib/format'
import { Link } from '@/lib/router'
import { etaFor, validateApproval } from '@/logic/approvals'
import { useStore } from '@/store/AppStore'
import { ApprovalStatusBadge, Thumb } from '@/components/ui/bits'
import { AnimatedNumber, ProgressBar } from '@/components/ui/motion'
import { ConfirmDialog } from '@/components/ui/overlays'
import { Button, Card, DemoTag, EmptyState, Notice, SectionTitle } from '@/components/ui/primitives'

const FIX: Record<'limit' | 'budget' | 'balance' | 'stock', { label: string; to: string; cta: string }> = {
  limit: { label: 'Raise your per-purchase limit, or choose something cheaper.', to: '/settings', cta: 'Open Settings' },
  budget: { label: 'This is above the budget you set when you asked the assistant. Pick a lower-priced option.', to: '/shop', cta: 'Browse Smart Shop' },
  balance: { label: 'Add demo funds to your wallet to cover this purchase.', to: '/wallet', cta: 'Open Wallet' },
  stock: { label: 'Remove the unavailable item or choose an alternative.', to: '/shop', cta: 'Browse Smart Shop' },
}

const CONDITIONS = [
  'Your demo payment is reserved until delivery is confirmed.',
  'The merchant is paid only after you confirm delivery.',
  'If the order is cancelled or delivery fails, the reserved amount is refunded in demo mode.',
  'Nothing is charged until you press Approve purchase.',
]

export default function ApprovalDetail({ id }: { id: string }) {
  const { state, wallet, busy, actions } = useStore()
  const [error, setError] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<'reject' | 'cancel' | null>(null)
  const [lastConfirm, setLastConfirm] = useState<'reject' | 'cancel'>('reject')
  const approval = state.approvals.find((a) => a.id === id)
  const catalog = catalogProducts(state.marketplace)

  if (!approval) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="Approval not found"
        body="This request does not exist or was cleared from demo data."
        action={
          <Link to="/approvals" className="neu-btn neu-btn-primary">
            Back to approvals
          </Link>
        }
      />
    )
  }

  const merchant = catalogMerchant(approval.merchantId, state.marketplace.seller)
  const pending = approval.status === 'pending'
  const working = busy.has(approval.id)
  const limit = state.settings.spendingLimit
  const check = validateApproval(approval, { spendingLimit: limit, availableBalance: wallet.available }, money, catalog)
  const pct = Math.min(100, Math.round((approval.total / check.ceiling) * 100))
  const over = approval.total > check.ceiling

  const askConfirm = (kind: 'reject' | 'cancel') => {
    setLastConfirm(kind)
    setConfirm(kind)
  }
  const runConfirmed = () => {
    if (confirm === 'reject') actions.reject(approval.id)
    if (confirm === 'cancel') actions.cancelApproval(approval.id)
    setConfirm(null)
  }

  const approve = async () => {
    setError(null)
    const res = await actions.approve(approval.id)
    if (!res.ok) setError(res.error ?? 'Could not approve this purchase.')
  }

  return (
    <div>
      <Link to="/approvals" className="neu-btn neu-btn-sm mb-6 inline-flex">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        All approvals
      </Link>

      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-1.5">Purchase approval</p>
          <h1 className="font-display text-[28px] font-semibold leading-tight text-ink sm:text-[32px]">Review your purchase</h1>
          <p className="mt-1.5 text-[15px] text-ink-2">Request {approval.id.replace('APR-', '#')} from {merchant.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <DemoTag />
          <ApprovalStatusBadge status={approval.status} />
        </div>
      </div>

      {pending && (
        <div className="neu-well mb-8 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-warning-ink shadow-raised">
              <ClipboardCheck className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-ink">Your decision is needed</p>
              <p className="text-sm text-ink-3">Nothing is reserved or charged until you approve this purchase.</p>
            </div>
          </div>
          <p className="tnum font-display text-3xl font-semibold text-ink">{money(approval.total)}</p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Card className="p-6">
            <SectionTitle title={approval.items.length === 1 ? 'Selected product' : 'Selected products'} />
            <div className="space-y-3">
              {approval.items.map((item) => (
                <div key={item.productId} className="neu-well-sm flex items-center gap-4 p-3">
                  <Thumb item={{ ...item, photo: catalog.find((product) => product.id === item.productId)?.photo }} />
                  <div className="min-w-0 flex-1">
                    <Link to={`/shop/${item.productId}`} className="neu-focus rounded-md font-display text-base font-semibold leading-snug text-ink hover:text-accent">
                      {item.title}
                    </Link>
                    <p className="tnum mt-1 text-sm text-ink-3">
                      {money(item.price)} x {item.qty}
                    </p>
                  </div>
                  <p className="tnum font-display text-base font-semibold text-ink">{money(item.price * item.qty)}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="p-6">
              <SectionTitle title="Merchant" />
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-accent shadow-raised-sm">
                  <Store className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="font-display text-base font-semibold text-ink">{merchant.name}</p>
                  <p className="text-[13px] text-ink-3">{merchant.city} · since {merchant.since}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-ink-3">{merchant.blurb}</p>
            </Card>
            <Card className="p-6">
              <SectionTitle title="Delivery estimate" />
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-accent shadow-raised-sm">
                  <CalendarClock className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="font-display text-base font-semibold text-ink">{formatLongDate(etaFor(approval.decidedAt ?? approval.createdAt, approval.deliveryDays))}</p>
                  <p className="text-[13px] text-ink-3">About {approval.deliveryDays} days after approval</p>
                </div>
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <SectionTitle title="Protection conditions" hint="How your demo payment is handled" />
            <ul className="space-y-3">
              {CONDITIONS.map((c) => (
                <li key={c} className="flex gap-3 text-[15px] leading-snug text-ink-3">
                  <LockKeyhole className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent" aria-hidden />
                  {c}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <Card className="p-6">
            <SectionTitle title="Cost and budget" />
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-2">Subtotal</dt>
                <dd className="tnum font-semibold text-ink">{money(approval.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-2">Delivery</dt>
                <dd className="tnum font-semibold text-ink">{approval.deliveryFee === 0 ? 'Free' : money(approval.deliveryFee)}</dd>
              </div>
            </dl>
            <div className="neu-divider my-4" />
            <div className="flex items-baseline justify-between">
              <span className="font-semibold text-ink">Total cost</span>
              <span className="tnum font-display text-3xl font-semibold text-ink">
                <AnimatedNumber value={approval.total} format={money} />
              </span>
            </div>

            <div className="neu-well mt-5 p-4">
              <div className="flex items-center justify-between text-[13px]">
                <span className="eyebrow">{approval.requestBudget ? 'Your request budget' : 'Spending limit'}</span>
                <span className="tnum font-semibold text-ink">{money(check.ceiling)}</span>
              </div>
              <ProgressBar className="mt-3" value={pct} tone={over ? 'danger' : 'accent'} label={`Total is ${pct}% of the budget`} />
              <dl className="mt-3 space-y-1.5 text-[13px] text-ink-3">
                <div className="flex justify-between">
                  <dt>Per-purchase limit</dt>
                  <dd className="tnum text-ink-3">{money(limit)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Available demo balance</dt>
                  <dd className="tnum text-ink-3">{money(wallet.available)}</dd>
                </div>
              </dl>
            </div>

            {pending && !check.ok && (
              <Notice tone="danger" icon={AlertTriangle} className="mt-4">
                <p className="font-semibold">This purchase cannot be approved</p>
                <ul className="mt-2 space-y-3 text-ink-3">
                  {check.issues.map((i) => (
                    <li key={i.message}>
                      <p className="font-medium text-ink">{i.message}</p>
                      <p className="mt-0.5 text-[13px]">
                        {FIX[i.code].label}{' '}
                        <Link to={FIX[i.code].to} className="font-semibold text-accent underline underline-offset-2">
                          {FIX[i.code].cta}
                        </Link>
                      </p>
                    </li>
                  ))}
                </ul>
              </Notice>
            )}
            {error && check.ok && (
              <Notice tone="danger" icon={AlertTriangle} className="mt-4">
                {error}
              </Notice>
            )}

            {pending ? (
              <div className="mt-5 space-y-3">
                <Button variant="primary" className="w-full !min-h-[52px] text-[15px]" icon={CheckCircle2} loading={working} disabled={!check.ok} onClick={() => void approve()}>
                  {working ? 'Reserving demo payment...' : 'Approve purchase'}
                </Button>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="danger" icon={X} disabled={working} onClick={() => askConfirm('reject')}>
                    Reject
                  </Button>
                  <Button icon={Undo2} disabled={working} onClick={() => askConfirm('cancel')}>
                    Cancel
                  </Button>
                </div>
                <p className="text-center text-[12px] leading-snug text-ink-3">
                  Reject declines this purchase. Cancel withdraws the request. Either way nothing is reserved.
                </p>
              </div>
            ) : (
              <Notice tone={approval.status === 'approved' ? 'success' : 'neutral'} icon={approval.status === 'approved' ? CheckCircle2 : X} className="mt-5 animate-pop">
                <p className="font-semibold capitalize">This request was {approval.status}.</p>
                {approval.status === 'approved' && approval.orderId ? (
                  <p className="mt-1 text-ink-3">
                    Your demo payment is reserved until delivery is confirmed.{' '}
                    <Link to={`/tracking/${approval.orderId}`} className="font-semibold text-accent underline underline-offset-2">
                      Track this order
                    </Link>
                  </p>
                ) : (
                  <p className="mt-1 text-ink-3">No payment was reserved.</p>
                )}
              </Notice>
            )}
          </Card>
        </aside>
      </div>

      <ConfirmDialog
        open={confirm !== null}
        title={lastConfirm === 'reject' ? 'Reject this purchase?' : 'Cancel this request?'}
        tone={lastConfirm === 'reject' ? 'danger' : 'default'}
        confirmLabel={lastConfirm === 'reject' ? 'Reject purchase' : 'Cancel request'}
        onCancel={() => setConfirm(null)}
        onConfirm={runConfirmed}
      >
        <p className="text-sm text-ink-2">
          {lastConfirm === 'reject' ? 'This declines the purchase.' : 'This withdraws the request.'} Nothing has been reserved, so no demo funds move. You can add the product again any time.
        </p>
      </ConfirmDialog>
    </div>
  )
}
