import type { Approval, ApprovalSource, CartLine, DemoSellerProfile, LineSnapshot, Product } from '@/types'
import { PRODUCTS } from '@/data/products'
import { catalogMerchant } from '@/data/catalog'
import { DAY_MS } from '@/lib/format'

export const FREE_DELIVERY_THRESHOLD = 1500
export const DELIVERY_FEE = 79

export function deliveryFeeFor(subtotal: number): number {
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
}

function snapshot(product: Product, qty: number): LineSnapshot {
  return { productId: product.id, title: product.title, price: product.price, qty, art: product.art, tone: product.tone }
}

interface BuildOptions {
  source: ApprovalSource
  budget: number | null
  now: number
  /** Unique token so ids never collide when several are created in one tick. */
  nonce: string
  catalog?: Product[]
  seller?: DemoSellerProfile
}

/** Turn cart lines into one approval request per merchant. */
export function buildApprovals(lines: CartLine[], opts: BuildOptions): Approval[] {
  const catalog = opts.catalog ?? PRODUCTS
  const groups = new Map<string, Array<{ product: Product; qty: number }>>()
  for (const line of lines) {
    const product = catalog.find((item) => item.id === line.productId)
    if (!product) continue
    const list = groups.get(product.merchantId) ?? []
    list.push({ product, qty: line.qty })
    groups.set(product.merchantId, list)
  }

  return [...groups.entries()].map(([merchantId, entries], i) => {
    const items = entries.map((e) => snapshot(e.product, e.qty))
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0)
    const deliveryFee = deliveryFeeFor(subtotal)
    return {
      id: `APR-${opts.nonce}${i}`,
      source: opts.source,
      merchantId,
      merchantName: catalogMerchant(merchantId, opts.seller).name,
      items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      deliveryDays: Math.max(...entries.map((e) => e.product.deliveryDays)),
      requestBudget: opts.budget,
      status: 'pending' as const,
      createdAt: opts.now,
    }
  })
}

export interface ApprovalIssue {
  code: 'limit' | 'budget' | 'balance' | 'stock'
  message: string
}

export interface ValidationContext {
  spendingLimit: number
  availableBalance: number
}

export interface Validation {
  ok: boolean
  issues: ApprovalIssue[]
  /** Effective ceiling this purchase must stay under. */
  ceiling: number
}

export function validateApproval(a: Approval, ctx: ValidationContext, fmt: (n: number) => string, catalog: Product[] = PRODUCTS): Validation {
  const issues: ApprovalIssue[] = []
  const ceiling = a.requestBudget ? Math.min(a.requestBudget, ctx.spendingLimit) : ctx.spendingLimit

  if (a.total > ctx.spendingLimit) {
    issues.push({
      code: 'limit',
      message: `Total ${fmt(a.total)} exceeds your approved spending limit of ${fmt(ctx.spendingLimit)} per purchase.`,
    })
  }
  if (a.requestBudget && a.total > a.requestBudget) {
    issues.push({
      code: 'budget',
      message: `Total ${fmt(a.total)} is ${fmt(a.total - a.requestBudget)} over the ${fmt(a.requestBudget)} budget for this request.`,
    })
  }
  if (a.total > ctx.availableBalance) {
    issues.push({
      code: 'balance',
      message: `Your available demo balance is ${fmt(ctx.availableBalance)}, which does not cover ${fmt(a.total)}.`,
    })
  }
  for (const item of a.items) {
    const product = catalog.find((entry) => entry.id === item.productId)
    if (!product || product.availability === 'out_of_stock') {
      issues.push({ code: 'stock', message: `${item.title} is currently out of stock.` })
    } else if (item.qty > product.stock) {
      issues.push({ code: 'stock', message: `Only ${product.stock} of ${item.title} remain in stock.` })
    }
  }

  return { ok: issues.length === 0, issues, ceiling }
}

export function etaFor(createdAt: number, deliveryDays: number): number {
  return createdAt + deliveryDays * DAY_MS
}
