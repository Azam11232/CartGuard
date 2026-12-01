import { useState } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { money, timeAgo } from '@/lib/format'
import { Link } from '@/lib/router'
import { useStore } from '@/store/AppStore'
import { ApprovalStatusBadge, Thumb } from '@/components/ui/bits'
import { Stagger, StaggerItem } from '@/components/ui/motion'
import { Chip, EmptyState, PageHeader, cx } from '@/components/ui/primitives'

type Filter = 'pending' | 'all' | 'decided'

export default function ApprovalsList() {
  const { state } = useStore()
  const [filter, setFilter] = useState<Filter>('pending')

  const pending = state.approvals.filter((a) => a.status === 'pending')
  const list = state.approvals.filter((a) => (filter === 'all' ? true : filter === 'pending' ? a.status === 'pending' : a.status !== 'pending'))

  return (
    <div>
      <PageHeader
        eyebrow="Purchase Approvals"
        title="You decide every purchase"
        subtitle="Each order waits here until you approve it. Spending limits and budgets are checked before anything is reserved."
      />

      <div className="mb-6 flex flex-wrap gap-3" role="group" aria-label="Approval filter">
        <Chip active={filter === 'pending'} onClick={() => setFilter('pending')}>
          Pending ({pending.length})
        </Chip>
        <Chip active={filter === 'decided'} onClick={() => setFilter('decided')}>
          Decided
        </Chip>
        <Chip active={filter === 'all'} onClick={() => setFilter('all')}>
          All ({state.approvals.length})
        </Chip>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title={filter === 'pending' ? 'No approvals waiting' : 'No approvals here yet'}
          body="When you choose a product or check out your cart, the request appears here for your decision."
          action={
            <Link to="/shop" className="neu-btn neu-btn-primary">
              Browse Smart Shop
            </Link>
          }
        />
      ) : (
        <Stagger key={filter} className="space-y-4">
          {list.map((a) => {
            const isPending = a.status === 'pending'
            return (
              <StaggerItem key={a.id}>
                <Link to={`/approvals/${a.id}`} className="neu-focus block rounded-card">
                  <div className={cx('neu-card neu-lift relative flex flex-col gap-4 overflow-hidden p-4 sm:flex-row sm:items-center sm:p-5', isPending && 'ring-2 ring-warning/40')}>
                    {isPending && <span className="absolute inset-y-0 left-0 w-1.5 bg-warning" aria-hidden />}
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <Thumb item={a.items[0]} size="lg" />
                      <div className="min-w-0">
                        <p className="truncate font-display text-[17px] font-semibold text-ink">
                          {a.items.length === 1 ? a.items[0].title : `${a.items[0].title} + ${a.items.length - 1} more`}
                        </p>
                        <p className="mt-0.5 text-[13px] text-ink-3">
                          {a.merchantName} · Requested {timeAgo(a.createdAt)}
                        </p>
                        {a.requestBudget && <p className="tnum mt-1 text-[13px] text-ink-3">Your budget: {money(a.requestBudget)}</p>}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
                      <p className="tnum font-display text-2xl font-semibold text-ink">{money(a.total)}</p>
                      <ApprovalStatusBadge status={a.status} />
                      {isPending && <span className="hidden text-[13px] font-semibold text-accent sm:block">Review and decide</span>}
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            )
          })}
        </Stagger>
      )}
    </div>
  )
}
