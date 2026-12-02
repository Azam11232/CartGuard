import { useState } from 'react'
import { Link } from '@/lib/router'
import { catalogProducts } from '@/data/catalog'
import { money } from '@/lib/format'
import { useStore } from '@/store/AppStore'
import { ProductImage, productImageProps } from '@/components/ProductImage'
import { ConfirmDialog } from '@/components/ui/overlays'
import { Badge, Button, Card, Notice, PageHeader, SectionTitle } from '@/components/ui/primitives'

export default function SellerDashboard() {
  const { state, actions } = useStore()
  const [name, setName] = useState(state.marketplace.seller.name)
  const [city, setCity] = useState(state.marketplace.seller.city)
  const [blurb, setBlurb] = useState(state.marketplace.seller.blurb)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const seller = state.marketplace.seller
  const listings = catalogProducts(state.marketplace).filter((product) => product.merchantId === seller.id)
  const totalStock = listings.reduce((sum, product) => sum + product.stock, 0)

  const saveProfile = () => {
    const cleanName = name.trim()
    const cleanCity = city.trim()
    const cleanBlurb = blurb.trim()
    if (!cleanName || !cleanCity || !cleanBlurb) {
      setError('Complete the seller name, city and profile description.')
      return
    }
    actions.updateSellerProfile({ name: cleanName, city: cleanCity, blurb: cleanBlurb })
    setError(null)
  }

  const removeListing = () => {
    if (!confirmId) return
    const result = actions.deleteMarketplaceListing(confirmId)
    if (!result.ok) setError(result.error ?? 'The listing could not be deleted.')
    else setError(null)
    setConfirmId(null)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Demo Seller"
        title="Seller dashboard"
        subtitle="Manage this browser's demo listings. These products are examples only; there are no real storefronts or buyers."
        actions={
          <Link to="/seller/products/new" className="neu-btn neu-btn-primary">
            Add product
          </Link>
        }
      />

      <Notice className="mb-6">
        <p className="font-semibold">Local demo marketplace</p>
        <p className="mt-1 text-ink-3">Products you add are labelled as demo marketplace listings and appear in Buyer Smart Shop. No seller account or backend is used.</p>
      </Notice>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="eyebrow">Your listings</p>
          <p className="tnum mt-2 font-display text-3xl font-semibold text-ink">{listings.length}</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Items in stock</p>
          <p className="tnum mt-2 font-display text-3xl font-semibold text-ink">{totalStock}</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Seller mode</p>
          <p className="mt-2"><Badge tone="accent">Demo only</Badge></p>
        </Card>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.8fr)]">
        <section>
          <SectionTitle title="Manage listings" hint="Changes are saved in this browser and reflected in Smart Shop." />
          {listings.length === 0 ? (
            <Card className="p-6 text-center">
              <p className="font-display text-lg font-semibold text-ink">No listings yet</p>
              <p className="mt-1 text-sm text-ink-3">Add a demo product to make it available to buyers.</p>
              <Link to="/seller/products/new" className="neu-btn neu-btn-primary mt-4 inline-flex">Add your first product</Link>
            </Card>
          ) : (
            <div className="space-y-4">
              {listings.map((product) => (
                <Card key={product.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="h-24 w-28 shrink-0 overflow-hidden rounded-ctl bg-surface">
                    <ProductImage {...productImageProps(product)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Badge tone={product.stock === 0 ? 'danger' : 'neutral'}>
                      {product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}
                    </Badge>
                    <h2 className="mt-2 truncate font-display font-semibold text-ink">{product.title}</h2>
                    <p className="tnum mt-1 text-sm text-ink-3">{money(product.price)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/seller/products/${product.id}`} className="neu-btn neu-btn-sm">Edit</Link>
                    <Button size="sm" variant="danger" onClick={() => { setError(null); setConfirmId(product.id) }}>Delete</Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <Card className="h-fit p-6">
          <SectionTitle title="Demo seller profile" hint="Shown on your marketplace products." />
          <div className="space-y-4">
            <div>
              <label htmlFor="seller-name" className="eyebrow mb-2 block">Seller name</label>
              <input id="seller-name" className="neu-input" maxLength={60} value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div>
              <label htmlFor="seller-city" className="eyebrow mb-2 block">City</label>
              <input id="seller-city" className="neu-input" maxLength={60} value={city} onChange={(event) => setCity(event.target.value)} />
            </div>
            <div>
              <label htmlFor="seller-blurb" className="eyebrow mb-2 block">Profile description</label>
              <textarea id="seller-blurb" className="neu-input min-h-28 resize-y" maxLength={240} value={blurb} onChange={(event) => setBlurb(event.target.value)} />
            </div>
            {error && <p role="alert" className="text-sm text-danger-ink">{error}</p>}
            <Button variant="primary" onClick={saveProfile}>Save seller profile</Button>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmId !== null}
        title="Delete this demo listing?"
        tone="danger"
        confirmLabel="Delete listing"
        cancelLabel="Keep listing"
        onCancel={() => setConfirmId(null)}
        onConfirm={removeListing}
      >
        <p className="text-sm text-ink-2">This removes the product from Smart Shop, the cart and comparison. A listing in a pending purchase approval cannot be deleted until that approval is resolved.</p>
      </ConfirmDialog>
    </div>
  )
}
