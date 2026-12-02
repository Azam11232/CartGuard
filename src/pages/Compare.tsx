import { useMemo, type ReactNode } from 'react'
import { ArrowRight, ChevronDown, Plus, Scale, X } from 'lucide-react'
import { categoryLabel } from '@/data/products'
import { catalogMerchant, catalogProducts } from '@/data/catalog'
import { money } from '@/lib/format'
import { Link, useRouter } from '@/lib/router'
import { useStore } from '@/store/AppStore'
import { ProductImage, productImageProps } from '@/components/ProductImage'
import { AvailabilityBadge, Rating } from '@/components/ui/bits'
import { Badge, Button, Card, EmptyState, PageHeader, cx } from '@/components/ui/primitives'
import type { Product } from '@/types'

function Row({ label, items, differs, children }: { label: string; items: Product[]; differs?: boolean; children: (p: Product) => ReactNode }) {
  return (
    <tr className={cx(differs && 'bg-accent/[0.05]')}>
      <th scope="row" className={cx('sticky left-0 z-10 w-[120px] rounded-l-ctl px-3 py-3.5 text-left align-top text-[13px] font-semibold text-ink-3', differs ? 'bg-accent/10' : 'bg-surface')}>
        <span className="flex items-center gap-1.5">
          {differs && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-label="Differs between products" />}
          {label}
        </span>
      </th>
      {items.map((p) => (
        <td key={p.id} className="min-w-[200px] px-3 py-3.5 align-top text-sm text-ink">
          {children(p)}
        </td>
      ))}
    </tr>
  )
}

export default function Compare() {
  const { state, actions } = useStore()
  const { navigate } = useRouter()
  const catalog = useMemo(() => catalogProducts(state.marketplace), [state.marketplace])

  const items = useMemo(() => state.compare.map((id) => catalog.find((p) => p.id === id)).filter((p): p is Product => !!p), [catalog, state.compare])
  const addable = catalog.filter((p) => !state.compare.includes(p.id))

  const bestPrice = Math.min(...items.map((p) => p.price))
  const bestRating = Math.max(...items.map((p) => p.rating))
  const fastest = Math.min(...items.map((p) => p.deliveryDays))
  const specLabels = [...new Set(items.flatMap((p) => p.specs.map(([k]) => k)))]
  const specValue = (p: Product, label: string) => p.specs.find(([k]) => k === label)?.[1]
  const specDiffers = (label: string) => new Set(items.map((p) => specValue(p, label) ?? '')).size > 1
  const multi = items.length > 1

  const choose = (p: Product) => {
    const id = actions.requestPurchase(p.id)
    if (id) navigate(`/approvals/${id}`)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Product Comparison"
        title="Compare side by side"
        subtitle="Pick up to three products. The best value is marked in each row, and rows that differ are highlighted so trade-offs are easy to see."
        actions={
          items.length > 0 && (
            <Button size="sm" onClick={actions.clearCompare}>
              Clear all
            </Button>
          )
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={Scale}
          title="Nothing to compare yet"
          body="Use the compare button on any product, or pick from the assistant's recommendations."
          action={
            <Link to="/shop" className="neu-btn neu-btn-primary">
              Browse Smart Shop
            </Link>
          }
        />
      ) : (
        <>
          {items.length < 3 && addable.length > 0 && (
            <div className="relative mb-6 sm:w-96">
              <label htmlFor="compare-add" className="sr-only">
                Add a product to compare
              </label>
              <select id="compare-add" value="" onChange={(e) => e.target.value && actions.toggleCompare(e.target.value)} className="neu-input appearance-none !pr-10 font-semibold">
                <option value="">Add another product...</option>
                {addable.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({money(p.price)})
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-2" aria-hidden />
            </div>
          )}

          <Card className="neu-scroll overflow-x-auto p-4 sm:p-5">
            <table className="w-full border-separate border-spacing-y-1 text-left">
              <caption className="sr-only">Product comparison</caption>
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 z-10 w-[120px] bg-surface" />
                  {items.map((p) => (
                    <th key={p.id} scope="col" className="min-w-[200px] px-3 pb-4 align-top font-normal">
                      <div className="neu-well relative p-2">
                        <button type="button" onClick={() => actions.toggleCompare(p.id)} aria-label={`Remove ${p.title}`} className="neu-icon-btn !absolute !right-3.5 !top-3.5 !z-10 !h-9 !w-9">
                          <X className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        <div className="aspect-[4/3] overflow-hidden rounded-[14px]">
                          <ProductImage {...productImageProps(p)} />
                        </div>
                      </div>
                      <Link to={`/shop/${p.id}`} className="neu-focus mt-3 block rounded-md font-display text-base font-semibold leading-snug text-ink hover:text-accent">
                        {p.title}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <Row label="Price" items={items} differs={multi && new Set(items.map((p) => p.price)).size > 1}>
                  {(p) => (
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="tnum font-display text-xl font-semibold text-ink">{money(p.price)}</span>
                      {multi && p.price === bestPrice && items.some((q) => q.price !== bestPrice) && <Badge tone="success">Lowest</Badge>}
                    </span>
                  )}
                </Row>
                <Row label="Rating (demo)" items={items} differs={multi && new Set(items.map((p) => p.rating)).size > 1}>
                  {(p) => (
                    <span className="flex flex-wrap items-center gap-2">
                      {p.listingSource ? <span className="text-ink-3">Not yet rated</span> : <Rating value={p.rating} />}
                      {!p.listingSource && multi && p.rating === bestRating && items.some((q) => q.rating !== bestRating) && <Badge tone="success">Highest</Badge>}
                    </span>
                  )}
                </Row>
                <Row label="Delivery" items={items} differs={multi && new Set(items.map((p) => p.deliveryDays)).size > 1}>
                  {(p) => (
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="tnum">{p.deliveryDays} days</span>
                      {multi && p.deliveryDays === fastest && items.some((q) => q.deliveryDays !== fastest) && <Badge tone="success">Fastest</Badge>}
                    </span>
                  )}
                </Row>
                <Row label="Availability" items={items}>
                  {(p) => <AvailabilityBadge product={p} />}
                </Row>
                <Row label="Merchant" items={items} differs={multi && new Set(items.map((p) => p.merchantId)).size > 1}>
                  {(p) => catalogMerchant(p.merchantId, state.marketplace.seller).name}
                </Row>
                <Row label="Category" items={items} differs={multi && new Set(items.map((p) => p.category)).size > 1}>
                  {(p) => categoryLabel(p.category)}
                </Row>
                {specLabels.map((label) => (
                  <Row key={label} label={label} items={items} differs={multi && specDiffers(label)}>
                    {(p) => specValue(p, label) ?? <span className="text-ink-3">Not listed</span>}
                  </Row>
                ))}
                <tr>
                  <th scope="row" className="sticky left-0 z-10 bg-surface" />
                  {items.map((p) => (
                    <td key={p.id} className="px-3 pt-5 align-top">
                      <div className="flex flex-col gap-2.5">
                        <Button variant="primary" size="sm" icon={ArrowRight} disabled={p.availability === 'out_of_stock'} onClick={() => choose(p)}>
                          Choose this
                        </Button>
                        <Button size="sm" icon={Plus} disabled={p.availability === 'out_of_stock'} onClick={() => actions.addToCart(p.id)}>
                          Add to cart
                        </Button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  )
}
