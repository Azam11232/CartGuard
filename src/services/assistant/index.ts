import type { CategoryId, ChatRecommendation, Product } from '@/types'
import { money } from '@/lib/format'
import { categoryLabel } from '@/data/products'

/**
 * Shopping assistant boundary. The UI depends only on `ShoppingAssistant`.
 * `LocalShoppingAssistant` is a deterministic rule engine over the demo
 * catalog. It does not call any external AI service. A hosted model can be
 * added later by implementing the same interface.
 */
export interface AssistantReply {
  text: string
  budget: number | null
  results: ChatRecommendation[]
  /** Closest product just above budget, when nothing fits. */
  nearMissId?: string
}

export interface ShoppingAssistant {
  readonly name: string
  respond(query: string, catalog: Product[]): Promise<AssistantReply>
}

export interface ParsedQuery {
  budget: number | null
  terms: string[]
  category: CategoryId | null
  sort: 'relevance' | 'price' | 'rating'
}

const STOPWORDS = new Set([
  'a', 'an', 'the', 'me', 'my', 'i', 'we', 'find', 'show', 'get', 'buy', 'need', 'want', 'looking', 'look', 'for', 'with', 'and', 'or',
  'some', 'any', 'good', 'great', 'nice', 'best', 'top', 'cheap', 'cheapest', 'affordable', 'please', 'can', 'you', 'to', 'of', 'in',
  'under', 'below', 'within', 'upto', 'up', 'less', 'than', 'max', 'maximum', 'budget', 'around', 'about', 'at', 'most', 'rs', 'inr',
  'rupees', 'rupee', 'something', 'recommend', 'suggest', 'pair', 'new', 'is', 'are', 'that', 'on', 'under',
])

const CATEGORY_HINTS: Array<[CategoryId, string[]]> = [
  ['audio', ['headphone', 'headphones', 'earbud', 'earbuds', 'earphone', 'earphones', 'speaker', 'audio', 'headset']],
  ['wearables', ['watch', 'smartwatch', 'band', 'wearable', 'tracker']],
  ['computing', ['keyboard', 'mouse', 'powerbank', 'charger', 'laptop']],
  ['home', ['lamp', 'kettle', 'kitchen', 'home']],
  ['fashion', ['shoe', 'shoes', 'sneaker', 'sneakers', 'backpack', 'bag']],
  ['fitness', ['yoga', 'gym', 'bottle', 'mat', 'fitness', 'exercise']],
]

const SYNONYMS: Record<string, string> = { earphones: 'earbuds', earphone: 'earbuds', headset: 'headphones', bluetooth: 'wireless', cordless: 'wireless', shoes: 'sneakers', shoe: 'sneakers', 'power-bank': 'powerbank' }

const BUDGET_PATTERNS = [
  /(?:under|below|within|upto|up to|less than|max(?:imum)?|budget(?: of| is)?|around|at most|not more than|<=?)\s*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand)?/i,
  /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*(k|thousand)?/i,
  /([\d,]+(?:\.\d+)?)\s*(k|thousand)?\s*(?:rs|rupees|inr)\b/i,
]

const stem = (t: string) => (t.length > 3 && t.endsWith('s') ? t.slice(0, -1) : t)

export function parseQuery(query: string): ParsedQuery {
  const lower = query.toLowerCase()

  let budget: number | null = null
  let budgetSpan = ''
  for (const re of BUDGET_PATTERNS) {
    const m = re.exec(lower)
    if (m) {
      const n = parseFloat(m[1].replace(/,/g, ''))
      if (Number.isFinite(n) && n > 0) {
        budget = Math.round(m[2] ? n * 1000 : n)
        budgetSpan = m[0]
        break
      }
    }
  }

  const rest = lower.replace(budgetSpan, ' ').replace(/[^a-z0-9\s-]/g, ' ')
  const raw = rest.split(/\s+/).filter(Boolean)
  const terms = raw
    .filter((t) => !STOPWORDS.has(t) && !/^\d+$/.test(t))
    .map((t) => SYNONYMS[t] ?? t)
    .filter((t, i, arr) => arr.indexOf(t) === i)

  let category: CategoryId | null = null
  for (const [id, hints] of CATEGORY_HINTS) {
    if (raw.some((t) => hints.includes(t))) {
      category = id
      break
    }
  }

  const sort: ParsedQuery['sort'] = /\b(cheap|cheapest|lowest|affordable)\b/.test(lower)
    ? 'price'
    : /\b(best|top rated|top-rated|highest rated)\b/.test(lower)
      ? 'rating'
      : 'relevance'

  return { budget, terms, category, sort }
}

const haystack = (p: Product) =>
  [p.title, p.category, categoryLabel(p.category), ...p.tags, ...p.highlights].join(' ').toLowerCase()

const matchesTerm = (h: string, term: string) => h.includes(term) || h.includes(stem(term))

function reasonsFor(p: Product, parsed: ParsedQuery, matched: string[]): string[] {
  const reasons: string[] = []
  if (parsed.budget) {
    const left = parsed.budget - p.price
    reasons.push(
      left === 0
        ? `Costs exactly your ${money(parsed.budget)} budget.`
        : `${money(p.price)} is ${money(left)} under your ${money(parsed.budget)} budget.`,
    )
  } else {
    reasons.push(`Priced at ${money(p.price)} with no budget cap applied.`)
  }
  if (matched.length) reasons.push(`Matches ${matched.map((t) => `"${t}"`).join(', ')} from your request.`)
  if (p.highlights[0]) reasons.push(`${p.highlights.slice(0, 2).join(' and ')}.`)
  reasons.push(
    p.listingSource
      ? 'New demo marketplace listing with no ratings yet.'
      : `Rated ${p.rating.toFixed(1)} (demo data) by ${p.reviews.toLocaleString('en-IN')} reviewers.`,
  )
  if (p.deliveryDays <= 2) reasons.push(`Fast delivery in about ${p.deliveryDays} days.`)
  return reasons.slice(0, 4)
}

export class LocalShoppingAssistant implements ShoppingAssistant {
  readonly name = 'CartGuard Local Assistant'

  async respond(query: string, catalog: Product[]): Promise<AssistantReply> {
    // Small pause so the UI can show a thinking state; the work itself is synchronous.
    await new Promise((r) => setTimeout(r, 450))
    return this.run(query, catalog)
  }

  run(query: string, catalog: Product[]): AssistantReply {
    const parsed = parseQuery(query)
    const subject = parsed.terms.join(' ') || (parsed.category ? categoryLabel(parsed.category).toLowerCase() : 'products')

    if (!parsed.terms.length && !parsed.category && !parsed.budget) {
      return {
        text: 'Tell me what you are shopping for and, optionally, a budget. For example: "wireless headphones under ₹3,000".',
        budget: null,
        results: [],
      }
    }

    const inStock = catalog.filter((p) => p.availability !== 'out_of_stock')
    const hits = (list: Product[], mode: 'all' | 'any') =>
      list.filter((p) => {
        const h = haystack(p)
        if (!parsed.terms.length) return parsed.category ? p.category === parsed.category : true
        return mode === 'all' ? parsed.terms.every((t) => matchesTerm(h, t)) : parsed.terms.some((t) => matchesTerm(h, t))
      })

    let pool = hits(inStock, 'all')
    let relaxed = false
    if (!pool.length && parsed.terms.length) {
      pool = hits(inStock, 'any')
      relaxed = pool.length > 0
    }

    const withinBudget = parsed.budget ? pool.filter((p) => p.price <= parsed.budget!) : pool

    if (!withinBudget.length) {
      const over = [...pool].sort((a, b) => a.price - b.price)[0]
      if (over && parsed.budget) {
        return {
          text: `Nothing for ${subject} fits ${money(parsed.budget)}. The closest is ${over.title} at ${money(over.price)}, which is ${money(over.price - parsed.budget)} over. You can raise the budget or keep browsing.`,
          budget: parsed.budget,
          results: [],
          nearMissId: over.id,
        }
      }
      return {
        text: `I could not find in-stock products for "${query.trim()}". Try a broader term such as headphones, watch or backpack.`,
        budget: parsed.budget,
        results: [],
      }
    }

    const scored = withinBudget.map((p) => {
      const h = haystack(p)
      const matched = parsed.terms.filter((t) => matchesTerm(h, t))
      let score = 40 + matched.length * 12 + p.rating * 7 + Math.min(p.reviews, 3000) / 300
      if (parsed.budget) score += (p.price / parsed.budget) * 8
      if (p.availability === 'low_stock') score -= 2
      if (parsed.sort === 'price') score = 100 - p.price / 100
      if (parsed.sort === 'rating') score = p.rating * 20 + Math.min(p.reviews, 3000) / 300
      return { p, matched, score }
    })
    scored.sort((a, b) => b.score - a.score || a.p.price - b.p.price)
    const top = scored.slice(0, 4)

    const cheapestId = [...top].sort((a, b) => a.p.price - b.p.price)[0].p.id
    const rated = top.filter(({ p }) => !p.listingSource)
    const topRatedId = rated.length ? [...rated].sort((a, b) => b.p.rating - a.p.rating)[0].p.id : null
    const results: ChatRecommendation[] = top.map(({ p, matched, score }, i) => ({
      productId: p.id,
      score: Math.round(score),
      label: i === 0 ? 'Best match' : p.id === topRatedId ? 'Top rated' : p.id === cheapestId ? 'Lowest price' : 'Also fits',
      reasons: reasonsFor(p, parsed, matched),
    }))

    const budgetText = parsed.budget ? ` under ${money(parsed.budget)}` : ''
    const lead = relaxed ? `I could not match every word, so these are the closest options for ${subject}${budgetText}.` : `I found ${withinBudget.length} option${withinBudget.length === 1 ? '' : 's'} for ${subject}${budgetText}.`
    return {
      text: `${lead} My top pick is ${top[0].p.title} at ${money(top[0].p.price)}. Compare a few, then choose one to send for your approval.`,
      budget: parsed.budget,
      results,
    }
  }
}

export const shoppingAssistant: ShoppingAssistant = new LocalShoppingAssistant()
