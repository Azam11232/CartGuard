import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, ArrowRight, Minus, Plus, ShieldCheck, ShoppingCart, Store, Trash2, Truck } from 'lucide-react'
import { catalogMerchant, catalogProducts } from '@/data/catalog'
import { money, plural } from '@/lib/format'
import { Link, useRouter } from '@/lib/router'
import { MAX_QTY, resolveCart, type ResolvedLine } from '@/logic/cart'
import { FREE_DELIVERY_THRESHOLD, buildApprovals } from '@/logic/approvals'
import { useStore } from '@/store/AppStore'
import { Thumb } from '@/components/ui/bits'
import { AnimatedNumber, EASE } from '@/components/ui/motion'
import { ConfirmDialog } from '@/components/ui/overlays'
import { Badge, Button, Card, EmptyState, Notice, PageHeader, SectionTitle } from '@/components/ui/primitives'

export default function Cart() {
  const { state, wallet, actions } = useStore()
  const { navigate } = useRouter()
  const [confirmClear, setConfirmClear] = useState(false)
  const catalog = useMemo(() => catalogProducts(state.marketplace), [state.marketplace])
  const lines = resolveCart(state.cart, catalog)

  const groups = useMemo(
    () => buildApprovals(state.cart, { source: 'cart', budget: null, now: 0, nonce: 'PREVIEW', catalog, seller: state.marketplace.seller }),
    [catalog, state.cart, state.marketplace.seller],
  )
  const merchantMap = new Map<string, ResolvedLine[]>()
  for (const l of lines) merchantMap.set(l.product.merchantId, [...(merchantMap.get(l.product.merchantId) ?? []), l])
  const byMerchant = [...merchantMap.entries()]
  const grand = groups.reduce((s, g) => s + g.total, 0)
  const subtotal = groups.reduce((s, g) => s + g.subtotal, 0)
  const delivery = groups.reduce((s, g) => s + g.deliveryFee, 0)
  const itemCount = lines.reduce((n, l) => n + l.line.qty, 0)
  const limit = state.settings.spendingLimit
  const overLimit = groups.filter((g) => g.total > limit)
  const overBalance = grand > wallet.available

  const checkout = () => {
    const ids = actions.checkoutCart()
    if (!ids.length) return
    navigate(ids.length === 1 ? `/approvals/${ids[0]}` : '/approvals')
  }

  if (lines.length === 0) {
    return (
      <div>
        <PageHeader eyebrow="Cart" title="Your cart" subtitle="Items you add wait here. Checkout sends each order for your approval before anything is reserved." />
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          body="Add products from Smart Shop. Nothing is charged at checkout: every order needs your approval first."
          action={
            <Link to="/shop" className="neu-btn neu-btn-primary">
              Browse Smart Shop
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Cart"
        title="Your cart"
        subtitle={`${plural(itemCount, 'item')} ready to review. Nothing is reserved until you approve.`}
        actions={
          <Button size="sm" icon={Trash2} onClick={() => setConfirmClear(true)}>
            Clear cart
          </Button>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_370px]">
        <div className="space-y-6">
          {byMerchant.map(([merchantId, merchantLines]) => {
            const merchant = catalogMerchant(merchantId, state.marketplace.seller)
            const group = groups.find((g) => g.merchantId === merchantId)
            const toFree = group ? Math.max(0, FREE_DELIVERY_THRESHOLD - group.subtotal) : 0
            return (
              <Card key={merchantId} className="p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface text-accent shadow-raised-sm">
                      <Store className="h-[18px] w-[18px]" aria-hidden />
                    </span>
                    <div>
                      <p className="font-display text-base font-semibold text-ink">{merchant.name}</p>
                      <p className="text-[13px] text-ink-3">{merchant.city} · separate approval</p>
                    </div>
                  </div>
                  {group && (group.deliveryFee === 0 ? <Badge tone="success">Free delivery</Badge> : <Badge tone="warning">{money(toFree)} more for free delivery</Badge>)}
                </div>

                <ul className="space-y-3">
                  <AnimatePresence initial={false}>
                    {merchantLines.map(({ line, product }) => (
                      <motion.li
                        key={product.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -16, transition: { duration: 0.16 } }}
                        transition={{ duration: 0.24, ease: EASE }}
                        className="neu-well-sm flex flex-col gap-4 p-3 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-4">
                          <Thumb item={product} size="lg" />
                          <div className="min-w-0">
                            <Link to={`/shop/${product.id}`} className="neu-focus rounded-md font-display text-base font-semibold leading-snug text-ink hover:text-accent">
                              {product.title}
                            </Link>
                            <p className="tnum mt-1 text-sm text-ink-3">{money(product.price)} each</p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-ink-3">
                              <Truck className="h-3.5 w-3.5" aria-hidden />
                              About {product.deliveryDays} days
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <div className="flex items-center gap-1 rounded-full bg-surface p-1 shadow-raised-xs" role="group" aria-label={`Quantity for ${product.title}`}>
                            <button type="button" onClick={() => actions.setQty(product.id, line.qty - 1)} aria-label="Decrease quantity" className="neu-icon-btn !h-9 !w-9 !shadow-none">
                              <Minus className="h-4 w-4" aria-hidden />
                            </button>
                            <span className="relative flex h-6 w-8 items-center justify-center overflow-hidden text-sm font-bold text-ink" aria-live="polite">
                              <AnimatePresence mode="popLayout" initial={false}>
                                <motion.span key={line.qty} className="tnum" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.16, ease: EASE }}>
                                  {line.qty}
                                </motion.span>
                              </AnimatePresence>
                            </span>
                            <button
                              type="button"
                              onClick={() => actions.setQty(product.id, line.qty + 1)}
                              disabled={line.qty >= Math.min(MAX_QTY, product.stock)}
                              aria-label="Increase quantity"
                              className="neu-icon-btn !h-9 !w-9 !shadow-none"
                            >
                              <Plus className="h-4 w-4" aria-hidden />
                            </button>
                          </div>
                          <p className="tnum min-w-[84px] text-right font-display text-lg font-semibold text-ink">
                            <AnimatedNumber value={product.price * line.qty} format={money} />
                          </p>
                          <button type="button" onClick={() => actions.removeFromCart(product.id)} aria-label={`Remove ${product.title}`} className="neu-icon-btn !h-10 !w-10 text-danger-ink">
                            <Trash2 className="h-4 w-4" aria-hidden />
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </Card>
            )
          })}
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <Card className="p-6">
            <SectionTitle title="Order summary" />
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-3">Subtotal ({plural(itemCount, 'item')})</dt>
                <dd className="tnum font-semibold text-ink">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-3">Delivery</dt>
                <dd className="tnum font-semibold text-ink">{delivery === 0 ? 'Free' : money(delivery)}</dd>
              </div>
              {groups.length > 1 &&
                groups.map((g) => (
                  <div key={g.id} className="flex justify-between text-[13px] text-ink-3">
                    <dt>{g.merchantName}</dt>
                    <dd className="tnum">{money(g.total)}</dd>
                  </div>
                ))}
            </dl>
            <div className="neu-divider my-4" />
            <div className="flex items-baseline justify-between">
              <span className="font-semibold text-ink">Total</span>
              <span className="tnum font-display text-[28px] font-semibold text-ink">
                <AnimatedNumber value={grand} format={money} />
              </span>
            </div>
            {groups.length > 1 && <p className="mt-3 text-[13px] text-ink-3">Your items come from {groups.length} merchants, so you will review {groups.length} separate approvals.</p>}
            <div className="neu-well-sm mt-5 space-y-2.5 p-4 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-3">Per-purchase limit</span>
                <span className="tnum font-semibold text-ink">{money(limit)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-3">Available demo balance</span>
                <span className="tnum font-semibold text-ink">{money(wallet.available)}</span>
              </div>
            </div>
            {(overLimit.length > 0 || overBalance) && (
              <Notice icon={AlertTriangle} tone="warning" className="mt-3">
                {overLimit.length > 0
                  ? `${overLimit.map((g) => g.merchantName).join(' and ')} ${overLimit.length > 1 ? 'are' : 'is'} over your ${money(limit)} limit and would be blocked at approval.`
                  : 'This total is more than your available demo balance and would be blocked at approval.'}
              </Notice>
            )}
            <ol className="mt-5 space-y-2.5 text-[13px] text-ink-3" aria-label="What happens next">
              {['You review and approve each order', 'Demo payment is reserved, not paid out', 'Released to the merchant after delivery'].map((t, i) => (
                <li key={t} className="flex items-center gap-2.5">
                  <span className="tnum flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/10 text-[11px] font-bold text-accent">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
            <Button variant="primary" className="mt-6 w-full" icon={ArrowRight} onClick={checkout}>
              Review and approve
            </Button>
            <Notice icon={ShieldCheck} tone="success" className="mt-4">
              <span className="text-ink-3">Demo mode: no real payment is taken. Funds are only simulated.</span>
            </Notice>
          </Card>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear your cart?"
        tone="danger"
        confirmLabel="Clear cart"
        cancelLabel="Keep items"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          setConfirmClear(false)
          actions.clearCart()
        }}
      >
        <p className="text-sm text-ink-2">All {plural(itemCount, 'item')} will be removed from your cart. Nothing has been charged or reserved.</p>
      </ConfirmDialog>
    </div>
  )
}
