import { ArrowLeft, ArrowRight, Check, MapPin, PackageSearch, Plus, Scale, ShieldCheck, Store, Truck } from 'lucide-react'
import { categoryLabel } from '@/data/products'
import { catalogMerchant, catalogProducts } from '@/data/catalog'
import { money } from '@/lib/format'
import { Link, useRouter } from '@/lib/router'
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, deliveryFeeFor } from '@/logic/approvals'
import { useStore } from '@/store/AppStore'
import { ProductGallery } from '@/components/ProductGallery'
import { ProgressBar } from '@/components/ui/motion'
import { ProductCard } from '@/components/ProductCard'
import { AvailabilityBadge, Rating } from '@/components/ui/bits'
import { Badge, Button, Card, EmptyState, Notice, SectionTitle } from '@/components/ui/primitives'

export default function ProductDetail({ id }: { id: string }) {
  const { state, wallet, actions } = useStore()
  const { navigate } = useRouter()
  const catalog = catalogProducts(state.marketplace)
  const product = catalog.find((item) => item.id === id)

  if (!product) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="Product not found"
        body="This product is not in the demo catalog."
        action={
          <Link to="/shop" className="neu-btn neu-btn-primary">
            Back to Smart Shop
          </Link>
        }
      />
    )
  }

  const merchant = catalogMerchant(product.merchantId, state.marketplace.seller)
  const out = product.availability === 'out_of_stock'
  const total = product.price + deliveryFeeFor(product.price)
  const limit = state.settings.spendingLimit
  const usage = Math.min(100, Math.round((total / limit) * 100))
  const withinLimit = total <= limit
  const affordable = total <= wallet.available
  const comparing = state.compare.includes(product.id)
  const related = catalog.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3)

  const buyNow = () => {
    const approvalId = actions.requestPurchase(product.id)
    if (approvalId) navigate(`/approvals/${approvalId}`)
  }

  return (
    <div>
      <Link to="/shop" className="neu-btn neu-btn-sm mb-6 inline-flex">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Smart Shop
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="neu-card p-4 sm:p-5 lg:self-start">
          <ProductGallery product={product} dimmed={out} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
            <p className="text-xs text-ink-3">Product photo for demonstration. Real devices may show their own branding.</p>
            <Badge tone="accent">{merchant.name}</Badge>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow">{categoryLabel(product.category)}</span>
            <AvailabilityBadge product={product} />
          </div>
          <h1 className="mt-3 font-display text-[30px] font-semibold leading-tight text-ink sm:text-[36px]">{product.title}</h1>
          <div className="mt-3">
            {product.listingSource ? <Badge tone="neutral">New demo marketplace listing · no reviews yet</Badge> : <Rating value={product.rating} reviews={product.reviews} />}
          </div>
          <div className="neu-well mt-5 flex flex-wrap items-end justify-between gap-4 p-5">
            <div>
              <p className="eyebrow">Price</p>
              <p className="tnum mt-1 font-display text-[42px] font-semibold leading-none text-ink">{money(product.price)}</p>
            </div>
            <div className="text-right text-sm text-ink-3">
              <p>Delivery <span className="tnum font-semibold text-ink">{deliveryFeeFor(product.price) === 0 ? 'Free' : money(DELIVERY_FEE)}</span></p>
              <p className="mt-0.5">Total <span className="tnum font-semibold text-ink">{money(total)}</span></p>
            </div>
          </div>
          <p className="mt-2 text-sm text-ink-3">
            {deliveryFeeFor(product.price) === 0 ? 'Free delivery' : `${money(DELIVERY_FEE)} delivery (free over ${money(FREE_DELIVERY_THRESHOLD)})`} · Arrives in about {product.deliveryDays} days
          </p>
          <p className="mt-5 max-w-prose text-[15px] leading-relaxed text-ink-3">{product.description}</p>

          <div className="neu-well mt-6 p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow">Budget suitability</p>
              <Badge tone={withinLimit && affordable ? 'success' : 'danger'}>{withinLimit && affordable ? 'Within your limits' : withinLimit ? 'Exceeds demo balance' : 'Over spending limit'}</Badge>
            </div>
            <ProgressBar className="mt-4" value={usage} tone={withinLimit ? 'accent' : 'danger'} label={`Uses ${usage}% of your spending limit`} />
            <p className="mt-3 text-sm text-ink-3">
              <span className="tnum font-semibold text-ink">{money(total)}</span> with delivery uses <span className="tnum font-semibold text-ink">{usage}%</span> of your {money(limit)} per-purchase limit.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" icon={Plus} disabled={out} onClick={() => actions.addToCart(product.id)}>
              Add to cart
            </Button>
            <Button icon={ArrowRight} disabled={out} onClick={buyNow}>
              Buy now
            </Button>
            <Button icon={comparing ? Check : Scale} aria-pressed={comparing} onClick={() => actions.toggleCompare(product.id)}>
              {comparing ? 'In comparison' : 'Compare'}
            </Button>
          </div>
          <p className="mt-3 text-[13px] text-ink-3">Buying always asks for your explicit approval first. Nothing is reserved until you approve.</p>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-6">
          <SectionTitle title="Specifications" />
          <dl className="neu-well-sm divide-y-0 p-2">
            {product.specs.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-6 rounded-ctl px-3 py-3 text-sm">
                <dt className="text-ink-2">{k}</dt>
                <dd className="text-right font-semibold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <SectionTitle title="Merchant" />
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-accent shadow-raised-sm">
                <Store className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="font-display text-base font-semibold text-ink">{merchant.name}</p>
                <p className="flex items-center gap-1 text-[13px] text-ink-3">
                  <MapPin className="h-3.5 w-3.5" aria-hidden />
                  {merchant.city} · Selling since {merchant.since}
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm text-ink-3">{merchant.blurb}</p>
            <div className="mt-3">
              {product.listingSource ? <p className="text-sm text-ink-3">Demo seller profile · not rated</p> : <Rating value={merchant.rating} />}
            </div>
          </Card>
          <Notice icon={ShieldCheck} tone="success">
            <p className="font-semibold">CartGuard demo protection</p>
            <p className="mt-1 text-ink-3">Your demo payment is reserved until delivery is confirmed, and refunded if the order is cancelled or fails.</p>
          </Notice>
          <Notice icon={Truck}>
            <p className="text-ink-3">Estimated delivery in about {product.deliveryDays} days after approval.</p>
          </Notice>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <SectionTitle title={`More in ${categoryLabel(product.category)}`} />
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
