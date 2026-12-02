import type { ProductPhoto } from '@/data/photos'

export type CategoryId = 'audio' | 'wearables' | 'computing' | 'home' | 'fashion' | 'fitness'

export type ArtKind =
  | 'headphones'
  | 'earbuds'
  | 'speaker'
  | 'watch'
  | 'band'
  | 'keyboard'
  | 'mouse'
  | 'powerbank'
  | 'backpack'
  | 'sneakers'
  | 'bottle'
  | 'lamp'
  | 'kettle'
  | 'mat'

export type Availability = 'in_stock' | 'low_stock' | 'out_of_stock'

export interface Merchant {
  id: string
  name: string
  city: string
  since: number
  /** Demo data only. */
  rating: number
  blurb: string
}

export interface Product {
  id: string
  title: string
  category: CategoryId
  price: number
  description: string
  specs: Array<[string, string]>
  highlights: string[]
  tags: string[]
  merchantId: string
  availability: Availability
  stock: number
  /** Demo data only. */
  rating: number
  reviews: number
  deliveryDays: number
  art: ArtKind
  tone: string
  photo?: ProductPhoto
  listingSource?: 'marketplace-demo'
}

export type MarketplaceMode = 'buyer' | 'seller'

export interface DemoSellerProfile {
  id: string
  name: string
  city: string
  since: number
  blurb: string
}

export interface MarketplaceListing {
  id: string
  title: string
  category: CategoryId
  description: string
  price: number
  stock: number
  specs: Array<[string, string]>
  image: string
  createdAt: number
  updatedAt: number
}

export interface MarketplaceState {
  mode: MarketplaceMode
  seller: DemoSellerProfile
  listings: MarketplaceListing[]
}

export interface CartLine {
  productId: string
  qty: number
}

export interface LineSnapshot {
  productId: string
  title: string
  price: number
  qty: number
  art: ArtKind
  tone: string
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'
export type ApprovalSource = 'cart' | 'buy_now' | 'assistant'

export interface Approval {
  id: string
  source: ApprovalSource
  merchantId: string
  merchantName: string
  items: LineSnapshot[]
  subtotal: number
  deliveryFee: number
  total: number
  deliveryDays: number
  /** Budget the shopper asked the assistant to respect, if any. */
  requestBudget: number | null
  status: ApprovalStatus
  createdAt: number
  decidedAt?: number
  orderId?: string
}

export type OrderStatus =
  | 'awaiting_confirmation'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'delivery_failed'
  | 'refund_completed'

export type PaymentStatus = 'reserved' | 'released' | 'refund_processing' | 'refunded'

export interface OrderEvent {
  key: string
  at: number
  note?: string
}

export interface Order {
  id: string
  approvalId: string
  merchantId: string
  merchantName: string
  items: LineSnapshot[]
  subtotal: number
  deliveryFee: number
  total: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  trackingCode: string
  createdAt: number
  etaAt: number
  events: OrderEvent[]
}

export type ActivityType = 'approval' | 'order' | 'payment' | 'delivery' | 'refund'
export type ActivityStatus = 'completed' | 'pending' | 'declined'

export interface Activity {
  id: string
  type: ActivityType
  status: ActivityStatus
  title: string
  detail: string
  amount?: number
  orderId?: string
  approvalId?: string
  reference?: string
  at: number
}

export interface ChatRecommendation {
  productId: string
  label: string
  reasons: string[]
  score: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  budget?: number | null
  results?: ChatRecommendation[]
  at: number
}

export interface Settings {
  displayName: string
  spendingLimit: number
}

export interface AppState {
  version: 1
  settings: Settings
  wallet: { balance: number }
  marketplace: MarketplaceState
  cart: CartLine[]
  compare: string[]
  approvals: Approval[]
  orders: Order[]
  activity: Activity[]
  chat: ChatMessage[]
}
