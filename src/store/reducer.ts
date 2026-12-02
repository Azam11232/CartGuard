import type { Activity, Approval, AppState, ChatMessage, DemoSellerProfile, MarketplaceListing, MarketplaceMode, Order, OrderStatus, Settings } from '@/types'
import type { PaymentReceipt } from '@/services/payment'
import { money } from '@/lib/format'
import { addToCart, setCartQty } from '@/logic/cart'
import { validateApproval } from '@/logic/approvals'
import { canTransition, createOrder, orderIdFor } from '@/logic/orders'
import { walletSummary } from '@/logic/wallet'
import { catalogProducts } from '@/data/catalog'

export type Action =
  | { type: 'cart/add'; productId: string; qty?: number }
  | { type: 'cart/setQty'; productId: string; qty: number }
  | { type: 'cart/remove'; productId: string }
  | { type: 'cart/clear' }
  | { type: 'compare/set'; ids: string[] }
  | { type: 'approvals/create'; approvals: Approval[]; fromCart: boolean }
  | { type: 'approval/approve'; id: string; receipt: PaymentReceipt; now: number }
  | { type: 'approval/decline'; id: string; as: 'rejected' | 'cancelled'; now: number }
  | { type: 'order/advance'; id: string; to: OrderStatus; now: number; receipt?: PaymentReceipt }
  | { type: 'order/refund'; id: string; receipt: PaymentReceipt; now: number }
  | { type: 'chat/add'; message: ChatMessage }
  | { type: 'chat/clear' }
  | { type: 'settings/update'; patch: Partial<Settings> }
  | { type: 'wallet/topup'; amount: number; now: number }
  | { type: 'marketplace/mode'; mode: MarketplaceMode }
  | { type: 'marketplace/profile'; patch: Partial<Pick<DemoSellerProfile, 'name' | 'city' | 'blurb'>> }
  | { type: 'marketplace/listing/save'; listing: MarketplaceListing }
  | { type: 'marketplace/listing/delete'; id: string }
  | { type: 'reset'; state: AppState }

export const DEMO_START_BALANCE = 50000
export const DEFAULT_LIMIT = 20000
export const MAX_ACTIVITY = 300

const upsert = (list: Activity[], entry: Activity): Activity[] => {
  const rest = list.filter((a) => a.id !== entry.id)
  return [entry, ...rest].sort((a, b) => b.at - a.at).slice(0, MAX_ACTIVITY)
}

const push = (list: Activity[], ...entries: Activity[]): Activity[] => entries.reduce(upsert, list)

const TRANSITION_NOTE: Partial<Record<OrderStatus, string>> = {
  processing: 'The merchant confirmed your order.',
  shipped: 'Handed to the courier.',
  out_for_delivery: 'Out for delivery.',
  delivered: 'You confirmed delivery.',
  cancelled: 'The order was cancelled before shipping.',
  delivery_failed: 'The courier could not complete delivery.',
}

const TRANSITION_TITLE: Partial<Record<OrderStatus, string>> = {
  processing: 'Order processing',
  shipped: 'Order shipped',
  out_for_delivery: 'Out for delivery',
}

const itemsLabel = (o: Pick<Order, 'items'>) =>
  o.items.length === 1 ? o.items[0].title : `${o.items[0].title} and ${o.items.length - 1} more`

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'cart/add':
      return { ...state, cart: addToCart(state.cart, action.productId, action.qty ?? 1, catalogProducts(state.marketplace)) }
    case 'cart/setQty':
      return { ...state, cart: setCartQty(state.cart, action.productId, action.qty, catalogProducts(state.marketplace)) }
    case 'cart/remove':
      return { ...state, cart: state.cart.filter((l) => l.productId !== action.productId) }
    case 'cart/clear':
      return { ...state, cart: [] }
    case 'compare/set':
      return { ...state, compare: action.ids.slice(0, 3) }

    case 'approvals/create': {
      const entries: Activity[] = action.approvals.map((a) => ({
        id: `${a.id}:approval`,
        type: 'approval',
        status: 'pending',
        title: 'Approval requested',
        detail: `${a.items.length === 1 ? a.items[0].title : `${a.items.length} items`} from ${a.merchantName}`,
        amount: a.total,
        approvalId: a.id,
        at: a.createdAt,
      }))
      const ids = new Set(action.approvals.flatMap((a) => a.items.map((i) => i.productId)))
      return {
        ...state,
        approvals: [...action.approvals, ...state.approvals],
        cart: action.fromCart ? state.cart.filter((l) => !ids.has(l.productId)) : state.cart,
        activity: push(state.activity, ...entries),
      }
    }

    case 'approval/approve': {
      const approval = state.approvals.find((a) => a.id === action.id)
      if (!approval || approval.status !== 'pending') return state
      const wallet = walletSummary(state)
      const check = validateApproval(approval, { spendingLimit: state.settings.spendingLimit, availableBalance: wallet.available }, money, catalogProducts(state.marketplace))
      if (!check.ok) return state
      const order = createOrder(approval, action.now)
      const label = itemsLabel(order)
      return {
        ...state,
        approvals: state.approvals.map((a) =>
          a.id === approval.id ? { ...a, status: 'approved', decidedAt: action.now, orderId: order.id } : a,
        ),
        orders: [order, ...state.orders],
        activity: push(
          state.activity,
          { id: `${approval.id}:approval`, type: 'approval', status: 'completed', title: 'Purchase approved', detail: `${label} from ${approval.merchantName}`, amount: approval.total, approvalId: approval.id, orderId: order.id, at: action.now },
          { id: `${order.id}:order`, type: 'order', status: 'completed', title: 'Order created', detail: `${label}. Delivery expected in ${approval.deliveryDays} days.`, amount: order.total, orderId: order.id, approvalId: approval.id, at: action.now + 1 },
          { id: `${order.id}:reserved`, type: 'payment', status: 'completed', title: 'Demo payment reserved', detail: 'Held until you confirm delivery.', amount: order.total, orderId: order.id, reference: action.receipt.reference, at: action.now + 2 },
        ),
      }
    }

    case 'approval/decline': {
      const approval = state.approvals.find((a) => a.id === action.id)
      if (!approval || approval.status !== 'pending') return state
      return {
        ...state,
        approvals: state.approvals.map((a) => (a.id === approval.id ? { ...a, status: action.as, decidedAt: action.now } : a)),
        activity: push(state.activity, {
          id: `${approval.id}:approval`,
          type: 'approval',
          status: 'declined',
          title: action.as === 'rejected' ? 'Purchase rejected' : 'Approval cancelled',
          detail: `${itemsLabel(approval)} from ${approval.merchantName}. Nothing was reserved.`,
          amount: approval.total,
          approvalId: approval.id,
          at: action.now,
        }),
      }
    }

    case 'order/advance': {
      const order = state.orders.find((o) => o.id === action.id)
      if (!order || action.to === 'refund_completed' || !canTransition(order.status, action.to)) return state
      if (action.to === 'delivered' && action.receipt?.kind !== 'release') return state

      const { to, now } = action
      const label = itemsLabel(order)
      const events = [...order.events, { key: to, at: now, note: TRANSITION_NOTE[to] }]
      let next: Order = { ...order, status: to, events }
      let activity = state.activity
      let wallet = state.wallet

      if (to === 'delivered' && action.receipt) {
        next = {
          ...next,
          paymentStatus: 'released',
          events: [...events, { key: 'released', at: now + 1, note: `${money(order.total)} released to ${order.merchantName} in demo mode.` }],
        }
        wallet = { balance: wallet.balance - order.total }
        activity = push(
          activity,
          { id: `${order.id}:delivered`, type: 'delivery', status: 'completed', title: 'Delivery confirmed', detail: label, orderId: order.id, at: now },
          { id: `${order.id}:released`, type: 'payment', status: 'completed', title: 'Payment released to merchant', detail: `Demo payment released to ${order.merchantName}.`, amount: order.total, orderId: order.id, reference: action.receipt.reference, at: now + 1 },
        )
      } else if (to === 'cancelled' || to === 'delivery_failed') {
        next = { ...next, paymentStatus: 'refund_processing' }
        activity = push(
          activity,
          to === 'cancelled'
            ? { id: `${order.id}:${to}`, type: 'order', status: 'declined', title: 'Order cancelled', detail: label, orderId: order.id, at: now }
            : { id: `${order.id}:${to}`, type: 'delivery', status: 'declined', title: 'Delivery failed', detail: label, orderId: order.id, at: now },
          { id: `${order.id}:refund`, type: 'refund', status: 'pending', title: 'Refund processing', detail: 'Returning your reserved demo payment.', amount: order.total, orderId: order.id, at: now + 1 },
        )
      } else {
        activity = push(activity, {
          id: `${order.id}:${to}`,
          type: 'order',
          status: 'completed',
          title: TRANSITION_TITLE[to] ?? 'Order updated',
          detail: label,
          orderId: order.id,
          at: now,
        })
      }

      return { ...state, wallet, activity, orders: state.orders.map((o) => (o.id === order.id ? next : o)) }
    }

    case 'order/refund': {
      const order = state.orders.find((o) => o.id === action.id)
      if (!order || order.paymentStatus !== 'refund_processing' || !canTransition(order.status, 'refund_completed')) return state
      const next: Order = {
        ...order,
        status: 'refund_completed',
        paymentStatus: 'refunded',
        events: [...order.events, { key: 'refund_completed', at: action.now, note: `${money(order.total)} returned to your demo balance.` }],
      }
      return {
        ...state,
        orders: state.orders.map((o) => (o.id === order.id ? next : o)),
        activity: push(state.activity, {
          id: `${order.id}:refund`,
          type: 'refund',
          status: 'completed',
          title: 'Refund completed',
          detail: `${money(order.total)} returned to your demo balance.`,
          amount: order.total,
          orderId: order.id,
          reference: action.receipt.reference,
          at: action.now,
        }),
      }
    }

    case 'chat/add':
      return { ...state, chat: [...state.chat, action.message].slice(-24) }
    case 'chat/clear':
      return { ...state, chat: [] }
    case 'settings/update':
      return { ...state, settings: { ...state.settings, ...action.patch } }

    case 'wallet/topup': {
      if (!(action.amount > 0)) return state
      return {
        ...state,
        wallet: { balance: state.wallet.balance + action.amount },
        activity: push(state.activity, {
          id: `topup:${action.now}`,
          type: 'payment',
          status: 'completed',
          title: 'Demo funds added',
          detail: 'Simulated top-up. No real money moved.',
          amount: action.amount,
          at: action.now,
        }),
      }
    }

    case 'marketplace/mode':
      return { ...state, marketplace: { ...state.marketplace, mode: action.mode } }

    case 'marketplace/profile':
      return { ...state, marketplace: { ...state.marketplace, seller: { ...state.marketplace.seller, ...action.patch } } }

    case 'marketplace/listing/save': {
      const exists = state.marketplace.listings.some((listing) => listing.id === action.listing.id)
      const listings = exists
        ? state.marketplace.listings.map((listing) => (listing.id === action.listing.id ? action.listing : listing))
        : [action.listing, ...state.marketplace.listings]
      return { ...state, marketplace: { ...state.marketplace, listings } }
    }

    case 'marketplace/listing/delete':
      return {
        ...state,
        marketplace: {
          ...state.marketplace,
          listings: state.marketplace.listings.filter((listing) => listing.id !== action.id),
        },
        cart: state.cart.filter((line) => line.productId !== action.id),
        compare: state.compare.filter((id) => id !== action.id),
      }

    case 'reset':
      return action.state
  }
}

export { orderIdFor }
