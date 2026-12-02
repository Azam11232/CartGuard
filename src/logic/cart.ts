import type { CartLine, Product } from '@/types'
import { PRODUCTS } from '@/data/products'

export const MAX_QTY = 10

export function addToCart(cart: CartLine[], productId: string, qty = 1, catalog: Product[] = PRODUCTS): CartLine[] {
  const product = catalog.find((item) => item.id === productId)
  if (!product || product.availability === 'out_of_stock') return cart
  const cap = Math.min(MAX_QTY, product.stock)
  const existing = cart.find((l) => l.productId === productId)
  if (existing) {
    return cart.map((l) => (l.productId === productId ? { ...l, qty: Math.min(cap, l.qty + qty) } : l))
  }
  return [...cart, { productId, qty: Math.min(cap, Math.max(1, qty)) }]
}

export function setCartQty(cart: CartLine[], productId: string, qty: number, catalog: Product[] = PRODUCTS): CartLine[] {
  const product = catalog.find((item) => item.id === productId)
  if (!product) return cart
  if (qty <= 0) return cart.filter((l) => l.productId !== productId)
  const cap = Math.min(MAX_QTY, product.stock)
  return cart.map((l) => (l.productId === productId ? { ...l, qty: Math.min(cap, qty) } : l))
}

export interface ResolvedLine {
  line: CartLine
  product: Product
}

export function resolveCart(cart: CartLine[], catalog: Product[] = PRODUCTS): ResolvedLine[] {
  return cart.flatMap((line) => {
    const product = catalog.find((item) => item.id === line.productId)
    return product ? [{ line, product }] : []
  })
}

export function cartSubtotal(cart: CartLine[]): number {
  return resolveCart(cart).reduce((sum, { line, product }) => sum + product.price * line.qty, 0)
}

export function cartCount(cart: CartLine[]): number {
  return cart.reduce((n, l) => n + l.qty, 0)
}

export function toggleCompare(ids: string[], id: string, max = 3): { ids: string[]; full: boolean } {
  if (ids.includes(id)) return { ids: ids.filter((x) => x !== id), full: false }
  if (ids.length >= max) return { ids, full: true }
  return { ids: [...ids, id], full: false }
}
