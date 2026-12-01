import type { AppState } from '@/types'

export interface WalletSummary {
  balance: number
  reserved: number
  available: number
  released: number
  refunded: number
}

/** Reserved and available balances are derived from orders so they can never drift. */
export function walletSummary(state: Pick<AppState, 'wallet' | 'orders'>): WalletSummary {
  let reserved = 0
  let released = 0
  let refunded = 0
  for (const o of state.orders) {
    if (o.paymentStatus === 'reserved' || o.paymentStatus === 'refund_processing') reserved += o.total
    else if (o.paymentStatus === 'released') released += o.total
    else if (o.paymentStatus === 'refunded') refunded += o.total
  }
  return {
    balance: state.wallet.balance,
    reserved,
    available: state.wallet.balance - reserved,
    released,
    refunded,
  }
}
