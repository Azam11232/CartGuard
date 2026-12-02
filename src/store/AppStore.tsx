import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import type { AppState, DemoSellerProfile, MarketplaceListing } from '@/types'
import { PRODUCTS } from '@/data/products'
import { catalogProducts, createMarketplaceState } from '@/data/catalog'
import { money } from '@/lib/format'
import { clearStorage, loadJson, saveJson } from '@/lib/storage'
import { toggleCompare as toggleCompareIds } from '@/logic/cart'
import { buildApprovals, validateApproval } from '@/logic/approvals'
import { canTransition, orderIdFor } from '@/logic/orders'
import { walletSummary } from '@/logic/wallet'
import { paymentService } from '@/services/payment'
import { shoppingAssistant } from '@/services/assistant'
import { MAX_LISTING_IMAGE_CHARS, MAX_MARKETPLACE_IMAGE_CHARS, marketplaceImageSize, validateListingImage } from '@/logic/marketplace'
import { StoreContext, type Store } from './context'
import { reducer } from './reducer'
import { emptyState, isValidMarketplaceState, isValidState, sampleState } from './seed'

const nonce = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase()

function init(): AppState {
  const saved = loadJson<unknown>()
  if (!isValidState(saved)) return sampleState()
  const hydrated: AppState = {
    ...saved,
    marketplace: isValidMarketplaceState(saved.marketplace) ? saved.marketplace : createMarketplaceState(),
  }
  // Earlier builds shipped a sample first name. Treat it as unset.
  return hydrated.settings.displayName === 'Aarav' ? { ...hydrated, settings: { ...hydrated.settings, displayName: '' } } : hydrated
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, init)
  const stateRef = useRef(state)
  const persistedMarketplace = useRef(state.marketplace)
  useLayoutEffect(() => {
    stateRef.current = state
  }, [state])
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set())
  const [assistantThinking, setThinking] = useState(false)
  const inflightRefunds = useRef(new Set<string>())

  useEffect(() => {
    const saved = saveJson(state)
    if (!saved && state.marketplace !== persistedMarketplace.current) {
      toast.error('Marketplace changes could not be saved in this browser. Remove some listings or images and try again.')
    }
    persistedMarketplace.current = state.marketplace
  }, [state])

  const mark = useCallback((id: string, on: boolean) => {
    setBusy((prev) => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  }, [])

  // Any order whose refund is still processing (including after a reload) gets completed here.
  useEffect(() => {
    for (const order of state.orders) {
      if (order.paymentStatus !== 'refund_processing' || inflightRefunds.current.has(order.id)) continue
      inflightRefunds.current.add(order.id)
      mark(order.id, true)
      paymentService
        .refund({ orderId: order.id, amount: order.total })
        .then((receipt) => {
          dispatch({ type: 'order/refund', id: order.id, receipt, now: Date.now() })
          toast.success(`Refund of ${money(order.total)} completed (demo)`)
        })
        .catch(() => toast.error('The demo refund could not be completed. Please retry from the order page.'))
        .finally(() => {
          inflightRefunds.current.delete(order.id)
          mark(order.id, false)
        })
    }
  }, [state.orders, mark])

  const wallet = useMemo(() => walletSummary(state), [state])

  const actions = useMemo<Store['actions']>(() => {
    const requestPurchase: Store['actions']['requestPurchase'] = (productId, opts) => {
      const current = stateRef.current
      const catalog = catalogProducts(current.marketplace)
      const product = catalog.find((item) => item.id === productId)
      if (!product) return null
      if (product.availability === 'out_of_stock') {
        toast.error(`${product.title} is out of stock.`)
        return null
      }
      const [approval] = buildApprovals([{ productId, qty: opts?.qty ?? 1 }], {
        source: opts?.source ?? 'buy_now',
        budget: opts?.budget ?? null,
        now: Date.now(),
        nonce: nonce(),
        catalog,
        seller: current.marketplace.seller,
      })
      dispatch({ type: 'approvals/create', approvals: [approval], fromCart: false })
      return approval.id
    }

    return {
      addToCart: (productId, qty = 1) => {
        const catalog = catalogProducts(stateRef.current.marketplace)
        const product = catalog.find((item) => item.id === productId)
        if (!product) return
        if (product.availability === 'out_of_stock') {
          toast.error(`${product.title} is out of stock.`)
          return
        }
        dispatch({ type: 'cart/add', productId, qty })
        toast.success('Added to cart', { description: product.title })
      },
      setQty: (productId, qty) => dispatch({ type: 'cart/setQty', productId, qty }),
      removeFromCart: (productId) => dispatch({ type: 'cart/remove', productId }),
      clearCart: () => dispatch({ type: 'cart/clear' }),
      toggleCompare: (productId) => {
        const { ids, full } = toggleCompareIds(stateRef.current.compare, productId)
        if (full) {
          toast.error('You can compare up to 3 products at a time.')
          return
        }
        dispatch({ type: 'compare/set', ids })
      },
      clearCompare: () => dispatch({ type: 'compare/set', ids: [] }),
      requestPurchase,
      checkoutCart: () => {
        const current = stateRef.current
        const cart = current.cart
        if (!cart.length) return []
        const approvals = buildApprovals(cart, {
          source: 'cart',
          budget: null,
          now: Date.now(),
          nonce: nonce(),
          catalog: catalogProducts(current.marketplace),
          seller: current.marketplace.seller,
        })
        dispatch({ type: 'approvals/create', approvals, fromCart: true })
        return approvals.map((a) => a.id)
      },

      approve: async (approvalId) => {
        const s = stateRef.current
        const approval = s.approvals.find((a) => a.id === approvalId)
        if (!approval || approval.status !== 'pending') return { ok: false, error: 'This approval is no longer pending.' }
        const check = validateApproval(
          approval,
          { spendingLimit: s.settings.spendingLimit, availableBalance: walletSummary(s).available },
          money,
          catalogProducts(s.marketplace),
        )
        if (!check.ok) return { ok: false, error: check.issues[0].message }

        mark(approvalId, true)
        try {
          const receipt = await paymentService.reserve({ orderId: orderIdFor(approvalId), amount: approval.total })
          const latest = stateRef.current
          const again = validateApproval(
            latest.approvals.find((a) => a.id === approvalId) ?? approval,
            { spendingLimit: latest.settings.spendingLimit, availableBalance: walletSummary(latest).available },
            money,
            catalogProducts(latest.marketplace),
          )
          if (!again.ok) return { ok: false, error: again.issues[0].message }
          dispatch({ type: 'approval/approve', id: approvalId, receipt, now: Date.now() })
          toast.success('Purchase approved', { description: `${money(approval.total)} reserved in demo mode.` })
          return { ok: true }
        } catch {
          return { ok: false, error: 'The demo payment could not be reserved. Please try again.' }
        } finally {
          mark(approvalId, false)
        }
      },
      reject: (approvalId) => {
        dispatch({ type: 'approval/decline', id: approvalId, as: 'rejected', now: Date.now() })
        toast('Purchase rejected', { description: 'Nothing was reserved.' })
      },
      cancelApproval: (approvalId) => {
        dispatch({ type: 'approval/decline', id: approvalId, as: 'cancelled', now: Date.now() })
        toast('Approval cancelled', { description: 'The request was withdrawn.' })
      },

      advanceOrder: async (orderId, to) => {
        const order = stateRef.current.orders.find((o) => o.id === orderId)
        if (!order) return { ok: false, error: 'Order not found.' }
        if (!canTransition(order.status, to) || to === 'refund_completed') {
          return { ok: false, error: `An order that is ${order.status.replace(/_/g, ' ')} cannot move to ${to.replace(/_/g, ' ')}.` }
        }
        if (to === 'delivered') {
          mark(orderId, true)
          try {
            const receipt = await paymentService.release({ orderId, amount: order.total })
            dispatch({ type: 'order/advance', id: orderId, to, now: Date.now(), receipt })
            toast.success('Delivery confirmed', { description: `${money(order.total)} released to ${order.merchantName} (demo).` })
            return { ok: true }
          } catch {
            return { ok: false, error: 'The demo payment could not be released. Please try again.' }
          } finally {
            mark(orderId, false)
          }
        }
        dispatch({ type: 'order/advance', id: orderId, to, now: Date.now() })
        if (to === 'cancelled' || to === 'delivery_failed') toast('Refund started', { description: 'Returning your reserved demo payment.' })
        return { ok: true }
      },

      ask: async (query) => {
        const text = query.trim()
        if (!text) return
        const now = Date.now()
        dispatch({ type: 'chat/add', message: { id: `u-${now}`, role: 'user', text, at: now } })
        setThinking(true)
        try {
          const reply = await shoppingAssistant.respond(text, catalogProducts(stateRef.current.marketplace))
          dispatch({
            type: 'chat/add',
            message: { id: `a-${Date.now()}`, role: 'assistant', text: reply.text, budget: reply.budget, results: reply.results, at: Date.now() },
          })
        } finally {
          setThinking(false)
        }
      },
      clearChat: () => dispatch({ type: 'chat/clear' }),
      updateSettings: (patch) => dispatch({ type: 'settings/update', patch }),
      setMarketplaceMode: (mode) => dispatch({ type: 'marketplace/mode', mode }),
      updateSellerProfile: (patch: Partial<Pick<DemoSellerProfile, 'name' | 'city' | 'blurb'>>) =>
        dispatch({ type: 'marketplace/profile', patch }),
      saveMarketplaceListing: (listing: MarketplaceListing) => {
        const current = stateRef.current
        const existing = current.marketplace.listings.find((item) => item.id === listing.id)
        const issue = validateListingImage(listing.image)
        if (issue) return { ok: false, error: issue }
        if (!listing.title.trim() || !listing.description.trim() || !listing.specs.length) {
          return { ok: false, error: 'Add a product name, description and at least one specification.' }
        }
        if (!Number.isInteger(listing.price) || listing.price <= 0 || !Number.isInteger(listing.stock) || listing.stock < 0) {
          return { ok: false, error: 'Enter a whole-rupee price above zero and a non-negative whole-number stock.' }
        }
        if (!existing && PRODUCTS.some((product) => product.id === listing.id)) {
          return { ok: false, error: 'This listing ID is already in use. Please try saving again.' }
        }
        const listings = existing
          ? current.marketplace.listings.map((item) => (item.id === listing.id ? listing : item))
          : [listing, ...current.marketplace.listings]
        const imageSize = marketplaceImageSize(listings)
        if (imageSize > MAX_MARKETPLACE_IMAGE_CHARS || listing.image.length > MAX_LISTING_IMAGE_CHARS) {
          return { ok: false, error: 'Marketplace images are using too much browser storage. Use a smaller image or delete a listing.' }
        }
        dispatch({ type: 'marketplace/listing/save', listing })
        return { ok: true }
      },
      deleteMarketplaceListing: (id) => {
        const hasPendingApproval = stateRef.current.approvals.some(
          (approval) => approval.status === 'pending' && approval.items.some((item) => item.productId === id),
        )
        if (hasPendingApproval) {
          return { ok: false, error: 'This product is in a pending approval. Resolve that approval before deleting the listing.' }
        }
        dispatch({ type: 'marketplace/listing/delete', id })
        return { ok: true }
      },
      topUp: (amount) => {
        dispatch({ type: 'wallet/topup', amount, now: Date.now() })
        toast.success(`${money(amount)} demo funds added`)
      },
      resetToSample: () => {
        inflightRefunds.current.clear()
        dispatch({ type: 'reset', state: { ...sampleState(), marketplace: stateRef.current.marketplace } })
        toast.success('Sample demo data restored')
      },
      startFresh: () => {
        inflightRefunds.current.clear()
        clearStorage()
        dispatch({ type: 'reset', state: emptyState() })
        toast.success('Started with a clean slate')
      },
    }
  }, [mark])

  const value = useMemo<Store>(() => ({ state, wallet, busy, assistantThinking, actions }), [state, wallet, busy, assistantThinking, actions])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export { useStore } from './context'
