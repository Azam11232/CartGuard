import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Plus, Scale, Truck } from 'lucide-react'
import type { Product } from '@/types'
import { Link } from '@/lib/router'
import { Tooltip } from '@/components/ui/overlays'
import { money } from '@/lib/format'
import { categoryLabel } from '@/data/products'
import { catalogMerchant } from '@/data/catalog'
import { useStore } from '@/store/AppStore'
import { ProductImage, productImageProps } from './ProductImage'
import { AvailabilityBadge, Rating } from './ui/bits'
import { Badge, cx } from './ui/primitives'

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { state, actions } = useStore()
  const [justAdded, setJustAdded] = useState(false)
  const timer = useRef<number>()
  const comparing = state.compare.includes(product.id)
  const inCart = state.cart.find((l) => l.productId === product.id)
  const merchant = catalogMerchant(product.merchantId, state.marketplace.seller)
  const out = product.availability === 'out_of_stock'

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const add = () => {
    actions.addToCart(product.id)
    setJustAdded(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setJustAdded(false), 1400)
  }

  return (
    <article className={cx('group neu-card neu-lift flex flex-col p-3.5', className)}>
      <div className="relative">
        <Link to={`/shop/${product.id}`} aria-label={`View ${product.title}`} className="neu-focus block rounded-[18px] bg-well p-1.5 shadow-inset-sm">
          <span className={cx('block aspect-[5/4] overflow-hidden rounded-[14px]', out && 'opacity-60 grayscale')}>
            <ProductImage {...productImageProps(product)} hoverZoom />
          </span>
        </Link>
        <div className="pointer-events-none absolute left-3.5 top-3.5">
          <AvailabilityBadge product={product} />
        </div>
        <span className="absolute right-3.5 top-3.5">
          <Tooltip label={comparing ? 'Remove from comparison' : 'Add to comparison'} side="bottom">
            <button
              type="button"
              onClick={() => actions.toggleCompare(product.id)}
              aria-pressed={comparing}
              aria-label={comparing ? `Remove ${product.title} from comparison` : `Compare ${product.title}`}
              className={cx('neu-icon-btn !h-10 !w-10 transition-colors', comparing && '!bg-accent-solid !text-white')}
            >
              {comparing ? <Check className="h-[18px] w-[18px]" aria-hidden /> : <Scale className="h-[18px] w-[18px]" aria-hidden />}
            </button>
          </Tooltip>
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
        <span className="eyebrow">{categoryLabel(product.category)}</span>
        <h3 className="mt-1.5 font-display text-[17px] font-semibold leading-snug text-ink">
          <Link to={`/shop/${product.id}`} className="neu-focus rounded-md hover:text-accent">
            {product.title}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink-3">
          {merchant.name}
          <span aria-hidden>·</span>
          <Truck className="h-3.5 w-3.5" aria-hidden />
          {product.deliveryDays} days
        </p>
        <div className="mt-2.5">
          {product.listingSource ? <Badge tone="neutral">Demo marketplace listing · new</Badge> : <Rating value={product.rating} reviews={product.reviews} />}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">Price</p>
            <p className="tnum font-display text-[25px] font-semibold leading-none text-ink">{money(product.price)}</p>
          </div>
          <button
            type="button"
            disabled={out}
            onClick={add}
            className={cx('neu-btn neu-btn-sm min-w-[104px]', !justAdded && 'neu-btn-primary')}
            aria-live="polite"
          >
            <AnimatePresence mode="wait" initial={false}>
              {justAdded ? (
                <motion.span key="added" className="flex items-center gap-1.5 text-success-ink" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                  <Check className="h-4 w-4" aria-hidden />
                  Added
                </motion.span>
              ) : (
                <motion.span key="add" className="flex items-center gap-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                  <Plus className="h-4 w-4" aria-hidden />
                  {out ? 'Sold out' : inCart ? `In cart (${inCart.qty})` : 'Add'}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
    </article>
  )
}
