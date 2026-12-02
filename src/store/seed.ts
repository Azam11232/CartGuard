import type { AppState } from '@/types'
import { createMarketplaceState } from '@/data/catalog'
import type { MarketplaceState } from '@/types'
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
    marketplace: createMarketplaceState(),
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

type PersistedState = Omit<AppState, 'marketplace'> & { marketplace?: unknown }

export function isValidState(v: unknown): v is PersistedState {
  if (!v || typeof v !== 'object') return false
  const s = v as Partial<PersistedState>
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

const isStringPair = (value: unknown): value is [string, string] =>
  Array.isArray(value) && value.length === 2 && typeof value[0] === 'string' && typeof value[1] === 'string'

export function isValidMarketplaceState(value: unknown): value is MarketplaceState {
  if (!value || typeof value !== 'object') return false
  const marketplace = value as Partial<MarketplaceState>
  const seller = marketplace.seller
  return (
    (marketplace.mode === 'buyer' || marketplace.mode === 'seller') &&
    !!seller &&
    typeof seller.id === 'string' &&
    typeof seller.name === 'string' &&
    typeof seller.city === 'string' &&
    typeof seller.since === 'number' &&
    typeof seller.blurb === 'string' &&
    Array.isArray(marketplace.listings) &&
    marketplace.listings.every(
      (listing) =>
        !!listing &&
        typeof listing.id === 'string' &&
        typeof listing.title === 'string' &&
        ['audio', 'wearables', 'computing', 'home', 'fashion', 'fitness'].includes(listing.category) &&
        typeof listing.description === 'string' &&
        typeof listing.price === 'number' &&
        Number.isFinite(listing.price) &&
        Number.isInteger(listing.stock) &&
        listing.stock >= 0 &&
        Array.isArray(listing.specs) &&
        listing.specs.every(isStringPair) &&
        typeof listing.image === 'string' &&
        typeof listing.createdAt === 'number' &&
        typeof listing.updatedAt === 'number',
    )
  )
}
