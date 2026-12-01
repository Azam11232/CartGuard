import { useState } from 'react'
import { ClipboardCheck, History, Package, ShieldCheck, Truck, Undo2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ActivityStatus, ActivityType } from '@/types'
import { dayLabel, formatDateTime, money } from '@/lib/format'
import { Link } from '@/lib/router'
import { useStore } from '@/store/AppStore'
import { ActivityStatusBadge } from '@/components/ui/bits'
import { Stagger, StaggerItem } from '@/components/ui/motion'
import { Chip, EmptyState, IconTile, PageHeader, type Tone } from '@/components/ui/primitives'

const TYPES: Array<{ id: ActivityType | 'all'; label: string }> = [
  { id: 'all', label: 'All types' },
  { id: 'approval', label: 'Approvals' },
  { id: 'order', label: 'Orders' },
  { id: 'payment', label: 'Payments' },
  { id: 'delivery', label: 'Deliveries' },
  { id: 'refund', label: 'Refunds' },
]

const STATUSES: Array<{ id: ActivityStatus | 'all'; label: string }> = [
  { id: 'all', label: 'Any status' },
  { id: 'completed', label: 'Completed' },
  { id: 'pending', label: 'Pending' },
  { id: 'declined', label: 'Declined' },
]

const ICON: Record<ActivityType, LucideIcon> = { approval: ClipboardCheck, order: Package, payment: ShieldCheck, delivery: Truck, refund: Undo2 }
const TONE: Record<ActivityStatus, Tone> = { completed: 'success', pending: 'warning', declined: 'danger' }

export default function Activity() {
  const { state } = useStore()
  const [type, setType] = useState<ActivityType | 'all'>('all')
  const [status, setStatus] = useState<ActivityStatus | 'all'>('all')

  const list = state.activity.filter((a) => (type === 'all' || a.type === type) && (status === 'all' || a.status === status))
  const dayKey = (at: number) => new Date(at).toDateString()
  const days: Array<{ key: string; label: string; items: typeof list }> = []
  for (const a of list) {
    const k = dayKey(a.at)
    const last = days[days.length - 1]
    if (last && last.key === k) last.items.push(a)
    else days.push({ key: k, label: dayLabel(a.at), items: [a] })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Activity History"
        title="Everything that happened"
        subtitle="A timeline of approvals, orders, payment reservations, deliveries, releases and refunds. All demo mode."
      />

      <div className="mb-3 flex flex-wrap gap-3" role="group" aria-label="Filter by type">
        {TYPES.map((t) => (
          <Chip key={t.id} active={type === t.id} onClick={() => setType(t.id)}>
            {t.label}
          </Chip>
        ))}
      </div>
      <div className="mb-6 flex flex-wrap gap-3" role="group" aria-label="Filter by status">
        {STATUSES.map((s) => (
          <Chip key={s.id} active={status === s.id} onClick={() => setStatus(s.id)}>
            {s.label}
          </Chip>
        ))}
      </div>

      <p className="mb-4 text-sm text-ink-3" aria-live="polite">
        <span className="tnum font-semibold text-ink">{list.length}</span> {list.length === 1 ? 'entry' : 'entries'}
      </p>

      {list.length === 0 ? (
        <EmptyState
          icon={History}
          title={state.activity.length === 0 ? 'No activity yet' : 'No entries match these filters'}
          body={state.activity.length === 0 ? 'Your approvals, orders and payments will be recorded here.' : 'Try a different type or status.'}
          action={
            state.activity.length > 0 ? (
              <button type="button" className="neu-btn" onClick={() => { setType('all'); setStatus('all') }}>
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-7">
          {days.map((day) => (
            <section key={day.key} aria-label={day.label}>
              <h2 className="eyebrow mb-3 px-1">{day.label}</h2>
              <Stagger as="ul" className="neu-card space-y-1 p-2 sm:p-3">
                {day.items.map((a) => {
                  const target = a.approvalId && a.type === 'approval' && a.status !== 'completed' ? `/approvals/${a.approvalId}` : a.orderId ? `/tracking/${a.orderId}` : a.approvalId ? `/approvals/${a.approvalId}` : null
                  const body = (
                    <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 flex-1 items-center gap-3.5">
                        <IconTile icon={ICON[a.type]} tone={TONE[a.status]} />
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold text-ink">{a.title}</p>
                          <p className="truncate text-[13px] text-ink-3">{a.detail}</p>
                          <p className="tnum mt-0.5 text-xs text-ink-3">
                            {formatDateTime(a.at)}
                            {a.reference ? ` · ${a.reference}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1.5">
                        {a.amount !== undefined && <span className="tnum font-display text-base font-semibold text-ink">{money(a.amount)}</span>}
                        <ActivityStatusBadge status={a.status} />
                      </div>
                    </div>
                  )
                  return (
                    <StaggerItem as="li" key={a.id} className="rounded-ctl transition-colors hover:bg-well/70">
                      {target ? (
                        <Link to={target} className="neu-focus block rounded-ctl">
                          {body}
                        </Link>
                      ) : (
                        body
                      )}
                    </StaggerItem>
                  )
                })}
              </Stagger>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
