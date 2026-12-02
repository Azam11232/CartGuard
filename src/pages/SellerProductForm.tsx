import { useState, type FormEvent } from 'react'
import { ArrowLeft, ImagePlus } from 'lucide-react'
import { CATEGORIES } from '@/data/products'
import type { CategoryId, MarketplaceListing } from '@/types'
import { resizeListingImage } from '@/logic/marketplace'
import { Link, useRouter } from '@/lib/router'
import { useStore } from '@/store/AppStore'
import { Button, Card, Notice, PageHeader } from '@/components/ui/primitives'

export default function SellerProductForm({ listingId }: { listingId?: string }) {
  const { state, actions } = useStore()
  const { navigate } = useRouter()
  const existing = listingId ? state.marketplace.listings.find((item) => item.id === listingId) : undefined
  const [title, setTitle] = useState(existing?.title ?? '')
  const [category, setCategory] = useState<CategoryId>(existing?.category ?? 'audio')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [price, setPrice] = useState(existing ? String(existing.price) : '')
  const [stock, setStock] = useState(existing ? String(existing.stock) : '1')
  const [specText, setSpecText] = useState(existing?.specs.map(([key, value]) => `${key}: ${value}`).join('\n') ?? '')
  const [image, setImage] = useState(existing?.image ?? '')
  const [error, setError] = useState<string | null>(null)
  const [readingImage, setReadingImage] = useState(false)

  if (listingId && !existing) {
    return (
      <div>
        <PageHeader eyebrow="Demo Seller" title="Listing not found" />
        <Notice tone="warning">This listing may have been deleted. It is not available in the seller dashboard.</Notice>
        <Link to="/seller" className="neu-btn mt-5 inline-flex">Back to seller dashboard</Link>
      </div>
    )
  }

  const selectImage = async (file?: File) => {
    if (!file) return
    setError(null)
    setReadingImage(true)
    try {
      setImage(await resizeListingImage(file))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The image could not be prepared.')
    } finally {
      setReadingImage(false)
    }
  }

  const parseSpecs = (): Array<[string, string]> | null => {
    const rows = specText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    const pairs: Array<[string, string]> = []
    for (const row of rows) {
      const separator = row.indexOf(':')
      if (separator < 1) return null
      const key = row.slice(0, separator).trim()
      const value = row.slice(separator + 1).trim()
      if (!key || !value) return null
      pairs.push([key, value])
    }
    return pairs.length ? pairs : null
  }

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedSpecs = parseSpecs()
    const parsedPrice = Number(price)
    const parsedStock = Number(stock)
    if (!title.trim() || !description.trim()) {
      setError('Enter a product name and description.')
      return
    }
    if (!Number.isInteger(parsedPrice) || parsedPrice <= 0) {
      setError('Enter a whole-rupee price above zero.')
      return
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setError('Stock must be a non-negative whole number.')
      return
    }
    if (!parsedSpecs) {
      setError('Add at least one specification in “name: value” format.')
      return
    }
    if (!image) {
      setError('Choose an image for this demo listing.')
      return
    }

    const now = Date.now()
    const listing: MarketplaceListing = {
      id: existing?.id ?? `seller-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim(),
      category,
      description: description.trim(),
      price: parsedPrice,
      stock: parsedStock,
      specs: parsedSpecs,
      image,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }
    const result = actions.saveMarketplaceListing(listing)
    if (!result.ok) {
      setError(result.error ?? 'The listing could not be saved.')
      return
    }
    navigate('/seller')
  }

  return (
    <div>
      <Link to="/seller" className="neu-btn neu-btn-sm mb-6 inline-flex">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Seller dashboard
      </Link>
      <PageHeader
        eyebrow="Demo Seller"
        title={existing ? 'Edit product' : 'Add product'}
        subtitle="This listing is saved only in this browser and will appear in the Buyer Smart Shop as a demo marketplace product."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-6">
          <form onSubmit={save} className="space-y-5">
            <div>
              <label htmlFor="product-title" className="eyebrow mb-2 block">Product name</label>
              <input id="product-title" className="neu-input" maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} required />
            </div>
            <div>
              <label htmlFor="product-category" className="eyebrow mb-2 block">Category</label>
              <select id="product-category" className="neu-input" value={category} onChange={(event) => setCategory(event.target.value as CategoryId)}>
                {CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="product-description" className="eyebrow mb-2 block">Description</label>
              <textarea id="product-description" className="neu-input min-h-32 resize-y" maxLength={1000} value={description} onChange={(event) => setDescription(event.target.value)} required />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="product-price" className="eyebrow mb-2 block">Price (₹)</label>
                <input id="product-price" className="neu-input tnum" type="number" min="1" step="1" value={price} onChange={(event) => setPrice(event.target.value)} required />
              </div>
              <div>
                <label htmlFor="product-stock" className="eyebrow mb-2 block">Stock</label>
                <input id="product-stock" className="neu-input tnum" type="number" min="0" step="1" value={stock} onChange={(event) => setStock(event.target.value)} required />
              </div>
            </div>
            <div>
              <label htmlFor="product-specs" className="eyebrow mb-2 block">Specifications</label>
              <textarea id="product-specs" className="neu-input min-h-32 resize-y" value={specText} onChange={(event) => setSpecText(event.target.value)} placeholder={'Material: Recycled aluminium\nWarranty: 1 year'} required />
              <p className="mt-1.5 text-xs text-ink-3">Enter one specification per line in “name: value” format.</p>
            </div>
            {error && <p role="alert" className="text-sm text-danger-ink">{error}</p>}
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" type="submit" loading={readingImage}>{existing ? 'Save changes' : 'Add demo product'}</Button>
              <Link to="/seller" className="neu-btn">Cancel</Link>
            </div>
          </form>
        </Card>

        <aside className="space-y-5">
          <Card className="p-5">
            <label htmlFor="product-image" className="eyebrow mb-3 block">Product image</label>
            <div className="neu-well flex aspect-[4/3] items-center justify-center overflow-hidden p-2">
              {image ? (
                <img src={image} alt={title || 'Demo product preview'} className="h-full w-full rounded-ctl object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-ink-3">
                  <ImagePlus className="h-8 w-8" aria-hidden />
                  <span className="text-sm">Choose an image to preview</span>
                </div>
              )}
            </div>
            <input id="product-image" className="neu-input mt-4 text-sm" type="file" accept="image/*" onChange={(event) => void selectImage(event.target.files?.[0])} />
            <p className="mt-2 text-xs leading-relaxed text-ink-3">Images are resized and stored in this browser. Use an image under 10 MB; total marketplace images are capped to protect local storage.</p>
          </Card>
          <Notice>
            <p className="font-semibold">Clearly marked demo data</p>
            <p className="mt-1 text-ink-3">The listing is not a real product offer. Ratings and reviews are not fabricated.</p>
          </Notice>
        </aside>
      </div>
    </div>
  )
}
