import { createContext, useContext } from 'react'
import type { AppState, ApprovalSource, DemoSellerProfile, MarketplaceListing, MarketplaceMode, OrderStatus, Settings } from '@/types'
import type { WalletSummary } from '@/logic/wallet'

export interface Result {
  ok: boolean
  error?: string
}

export interface Store {
  state: AppState
  wallet: WalletSummary
  /** ids currently waiting on the simulated payment service */
  busy: ReadonlySet<string>
  assistantThinking: boolean
  actions: {
    addToCart: (productId: string, qty?: number) => void
    setQty: (productId: string, qty: number) => void
    removeFromCart: (productId: string) => void
    clearCart: () => void
    toggleCompare: (productId: string) => void
    clearCompare: () => void
    requestPurchase: (productId: string, opts?: { budget?: number | null; source?: ApprovalSource; qty?: number }) => string | null
    checkoutCart: () => string[]
    approve: (approvalId: string) => Promise<Result>
    reject: (approvalId: string) => void
    cancelApproval: (approvalId: string) => void
    advanceOrder: (orderId: string, to: OrderStatus) => Promise<Result>
    ask: (query: string) => Promise<void>
    clearChat: () => void
    updateSettings: (patch: Partial<Settings>) => void
    setMarketplaceMode: (mode: MarketplaceMode) => void
    updateSellerProfile: (patch: Partial<Pick<DemoSellerProfile, 'name' | 'city' | 'blurb'>>) => void
    saveMarketplaceListing: (listing: MarketplaceListing) => Result
    deleteMarketplaceListing: (id: string) => Result
    topUp: (amount: number) => void
    resetToSample: () => void
    startFresh: () => void
  }
}

export const StoreContext = createContext<Store | null>(null)

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside AppStoreProvider')
  return ctx
}
