import type { AppState } from '@/types'
import { buildApprovals } from '@/logic/approvals'
import { orderIdFor } from '@/logic/orders'
import { makeDemoReceipt } from '@/services/payment'
import { DAY_MS } from '@/lib/format'
import { DEFAULT_LIMIT, DEMO_START_BALANCE, reducer } from './reducer'

export function emptyState(): AppState {
  return {
    version: 1,
    settings: { displayName: '', spendingLimit: DEFAULT_LIMIT },
    wallet: { balance: DEMO_START_BALANCE },
    cart: [],
    compare: [],
    approvals: [],
    orders: [],
    activity: [],
    chat: [],
  }
}

/**
 * Sample data is produced by running the real reducer with past timestamps,
 * so seeded orders obey exactly the same rules as orders you create yourself.
 */
export function sampleState(now = Date.now()): AppState {
  let s = emptyState()

  const make = (productId: string, nonce: string, at: number, budget: number | null = null) =>
    buildApprovals([{ productId, qty: 1 }], { source: budget ? 'assistant' : 'buy_now', budget, now: at, nonce })[0]

  // 1. Delivered order with payment released
  const t1 = now - 5 * DAY_MS
  const a1 = make('cuboid-speaker', 'S1', t1)
  s = reducer(s, { type: 'approvals/create', approvals: [a1], fromCart: false })
  s = reducer(s, { type: 'approval/approve', id: a1.id, now: t1 + 60_000, receipt: makeDemoReceipt('reserve', { orderId: orderIdFor(a1.id), amount: a1.total }, t1 + 60_000) })
  const o1 = orderIdFor(a1.id)
  s = reducer(s, { type: 'order/advance', id: o1, to: 'processing', now: t1 + 6 * 3600_000 })
  s = reducer(s, { type: 'order/advance', id: o1, to: 'shipped', now: t1 + 1 * DAY_MS })
  s = reducer(s, { type: 'order/advance', id: o1, to: 'out_for_delivery', now: t1 + 3 * DAY_MS })
  const tDel = t1 + 3 * DAY_MS + 5 * 3600_000
  s = reducer(s, { type: 'order/advance', id: o1, to: 'delivered', now: tDel, receipt: makeDemoReceipt('release', { orderId: o1, amount: a1.total }, tDel) })

  // 2. Order currently in transit with payment reserved
  const t2 = now - 1.4 * DAY_MS
  const a2 = make('tempo-s2', 'S2', t2)
  s = reducer(s, { type: 'approvals/create', approvals: [a2], fromCart: false })
  s = reducer(s, { type: 'approval/approve', id: a2.id, now: t2 + 60_000, receipt: makeDemoReceipt('reserve', { orderId: orderIdFor(a2.id), amount: a2.total }, t2 + 60_000) })
  const o2 = orderIdFor(a2.id)
  s = reducer(s, { type: 'order/advance', id: o2, to: 'processing', now: t2 + 4 * 3600_000 })
  s = reducer(s, { type: 'order/advance', id: o2, to: 'shipped', now: t2 + 20 * 3600_000 })

  // 3. A pending approval from the assistant, waiting for a decision
  const t3 = now - 25 * 60_000
  const a3 = make('aurora-over-ear', 'S3', t3, 3000)
  s = reducer(s, { type: 'approvals/create', approvals: [a3], fromCart: false })

  return s
}

export function isValidState(v: unknown): v is AppState {
  if (!v || typeof v !== 'object') return false
  const s = v as Partial<AppState>
  return (
    s.version === 1 &&
    !!s.settings &&
    typeof s.settings.spendingLimit === 'number' &&
    typeof s.wallet?.balance === 'number' &&
    Array.isArray(s.cart) &&
    Array.isArray(s.approvals) &&
    Array.isArray(s.orders) &&
    Array.isArray(s.activity) &&
    Array.isArray(s.compare) &&
    Array.isArray(s.chat)
  )
}
