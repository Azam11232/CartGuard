import type { Availability, ArtKind, DemoSellerProfile, MarketplaceListing, MarketplaceMode, MarketplaceState, Merchant, Product } from '@/types'
import { categoryLabel, getMerchant, PRODUCTS } from './products'

export const DEFAULT_SELLER: DemoSellerProfile = {
  id: 'cartguard-demo-seller',
  name: 'CartGuard Demo Store',
  city: 'Bengaluru',
  since: 2024,
  blurb: 'A local demo seller profile. Listings are examples created in this browser.',
}

export function createMarketplaceState(mode: MarketplaceMode = 'buyer'): MarketplaceState {
  return { mode, seller: { ...DEFAULT_SELLER }, listings: [] }
}

const ART_BY_CATEGORY: Record<MarketplaceListing['category'], ArtKind> = {
  audio: 'headphones',
  wearables: 'watch',
  computing: 'keyboard',
  home: 'lamp',
  fashion: 'backpack',
  fitness: 'mat',
}

const TONE_BY_CATEGORY: Record<MarketplaceListing['category'], string> = {
  audio: '#4666D5',
  wearables: '#6B7C99',
  computing: '#3C8F9E',
  home: '#C9A27A',
  fashion: '#26344F',
  fitness: '#6E9A86',
}

const availabilityFor = (stock: number): Availability =>
  stock === 0 ? 'out_of_stock' : stock <= 5 ? 'low_stock' : 'in_stock'

export function listingToProduct(listing: MarketplaceListing, seller: DemoSellerProfile): Product {
  const keywords = listing.title.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  return {
    id: listing.id,
    title: listing.title,
    category: listing.category,
    price: listing.price,
    description: listing.description,
    specs: listing.specs,
    highlights: listing.specs.slice(0, 2).map(([key, value]) => `${key}: ${value}`),
    tags: [...new Set([...keywords, listing.category, categoryLabel(listing.category).toLowerCase()])],
    merchantId: seller.id,
    availability: availabilityFor(listing.stock),
    stock: listing.stock,
    rating: 0,
    reviews: 0,
    deliveryDays: 3,
    art: ART_BY_CATEGORY[listing.category],
    tone: TONE_BY_CATEGORY[listing.category],
    photo: { src: listing.image, source: 'Local demo seller upload' },
    listingSource: 'marketplace-demo',
  }
}

export function catalogProducts(marketplace: MarketplaceState): Product[] {
  return [...PRODUCTS, ...marketplace.listings.map((listing) => listingToProduct(listing, marketplace.seller))]
}

export function catalogMerchant(id: string, seller?: DemoSellerProfile): Merchant {
  if (seller?.id === id) {
    return { id, name: seller.name, city: seller.city, since: seller.since, rating: 0, blurb: seller.blurb }
  }
  return getMerchant(id)
}
