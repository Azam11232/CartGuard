import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PackageSearch, Scale, Search, SlidersHorizontal, X } from 'lucide-react'
import { CATEGORIES, categoryLabel } from '@/data/products'
import { catalogProducts } from '@/data/catalog'
import type { CategoryId } from '@/types'
import { money } from '@/lib/format'
import { Link } from '@/lib/router'
import { useStore } from '@/store/AppStore'
import { AssistantPanel } from '@/components/AssistantPanel'
import { ProductCard } from '@/components/ProductCard'
import { DUR, EASE } from '@/components/ui/motion'
import { Select } from '@/components/ui/overlays'
import { Button, Chip, EmptyState, PageHeader, cx } from '@/components/ui/primitives'

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'rating'

const BUDGETS = [1000, 2000, 3000, 5000]

const SORTS: Array<{ value: Sort; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Rating (demo)' },
]

export default function SmartShop() {
  const { state } = useStore()
  const catalog = useMemo(() => catalogProducts(state.marketplace), [state.marketplace])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryId | 'all'>('all')
  const [maxPrice, setMaxPrice] = useState<number | null>(null)
  const [custom, setCustom] = useState('')
  const [sort, setSort] = useState<Sort>('featured')

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = catalog.filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (maxPrice !== null && p.price > maxPrice) return false
      if (!q) return true
      return [p.title, p.description, categoryLabel(p.category), ...p.tags].join(' ').toLowerCase().includes(q)
    })
    const sorted = [...list]
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
    return sorted
  }, [catalog, query, category, maxPrice, sort])

  const filtered = query || category !== 'all' || maxPrice !== null || sort !== 'featured'
  const reset = () => {
    setQuery('')
    setCategory('all')
    setMaxPrice(null)
    setCustom('')
    setSort('featured')
  }
  const pickBudget = (b: number | null) => {
    setMaxPrice(b)
    setCustom('')
  }
  const activeFilters = [
    query.trim() && { key: 'q', label: `"${query.trim()}"`, clear: () => setQuery('') },
    category !== 'all' && { key: 'c', label: categoryLabel(category), clear: () => setCategory('all') },
    maxPrice !== null && { key: 'b', label: `Under ${money(maxPrice)}`, clear: () => pickBudget(null) },
    sort !== 'featured' && { key: 's', label: SORTS.find((x) => x.value === sort)?.label ?? sort, clear: () => setSort('featured') },
  ].filter((f): f is { key: string; label: string; clear: () => void } => Boolean(f))
  const onCustom = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, '')
    setCustom(digits)
    setMaxPrice(digits ? Number(digits) : null)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Smart Shop"
        title="Find it. Approve it. Stay protected."
        subtitle="Ask the assistant for picks within your budget, or browse the demo catalog yourself. Ratings and stock levels are demo data."
        actions={
          state.compare.length > 0 && (
            <Link to="/compare" className="neu-btn">
              <Scale className="h-4 w-4" aria-hidden />
              Compare ({state.compare.length})
            </Link>
          )
        }
      />

      <AssistantPanel />

      <section aria-label="Browse products" className="mt-10">
        <div className="neu-card p-4 sm:p-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_230px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-2" aria-hidden />
              <label htmlFor="shop-search" className="sr-only">
                Search products
              </label>
              <input id="shop-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search headphones, watches, backpacks..." className="neu-input !pl-11" />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-2 hover:text-ink">
                  <X className="h-4 w-4" aria-hidden />
                </button>
              )}
            </div>
            <Select label="Sort products" value={sort} options={SORTS} onChange={setSort} icon={SlidersHorizontal} />
          </div>

          <div className="neu-scroll -mx-1 mt-4 flex gap-2.5 overflow-x-auto px-1 pb-2 pt-1" role="group" aria-label="Categories">
            <Chip active={category === 'all'} onClick={() => setCategory('all')}>
              All
            </Chip>
            {CATEGORIES.map((c) => (
              <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
                {c.label}
              </Chip>
            ))}
          </div>

          <div className="neu-divider my-3" />

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center" role="group" aria-label="Budget">
            <span className="eyebrow shrink-0">Budget</span>
            <div className="neu-scroll -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-2 pt-1 lg:flex-1">
              <Chip active={maxPrice === null} onClick={() => pickBudget(null)}>
                Any
              </Chip>
              {BUDGETS.map((b) => (
                <Chip key={b} active={maxPrice === b && !custom} onClick={() => pickBudget(maxPrice === b ? null : b)}>
                  Under {money(b)}
                </Chip>
              ))}
            </div>
            <div className="relative lg:w-48">
              <label htmlFor="shop-max" className="sr-only">
                Custom maximum price in rupees
              </label>
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-2" aria-hidden>
                ₹
              </span>
              <input id="shop-max" inputMode="numeric" value={custom} onChange={(e) => onCustom(e.target.value)} placeholder="Max price" className="neu-input tnum !min-h-[44px] !py-2 !pl-8 text-sm" />
            </div>
          </div>
        </div>

        <div className="mb-4 mt-6 flex flex-wrap items-center gap-x-4 gap-y-3" aria-live="polite">
          <p className="text-sm text-ink-3">
            Showing <span className="tnum font-semibold text-ink">{results.length}</span> of {catalog.length} products
          </p>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <AnimatePresence initial={false}>
              {activeFilters.map((f) => (
                <motion.button
                  key={f.key}
                  type="button"
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: DUR.fast, ease: EASE }}
                  onClick={f.clear}
                  aria-label={`Remove filter: ${f.label}`}
                  className="neu-focus inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-accent/10 px-3 text-[13px] font-semibold text-accent shadow-inset-sm transition-colors hover:bg-accent/15"
                >
                  {f.label}
                  <X className="h-3.5 w-3.5" aria-hidden />
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
          {filtered && (
            <Button size="sm" onClick={reset} icon={X}>
              Clear all
            </Button>
          )}
        </div>

        {results.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No products match"
            body="Try a different search, widen the budget or choose another category."
            action={<Button variant="primary" onClick={reset}>Reset filters</Button>}
          />
        ) : (
          <motion.div layout className={cx('grid gap-6 sm:grid-cols-2 xl:grid-cols-3')}>
            <AnimatePresence mode="popLayout" initial>
              {results.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: DUR.base + 0.04, ease: EASE, delay: Math.min(i, 9) * 0.03 }}
                  className="flex"
                >
                  <ProductCard product={p} className="w-full" />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </div>
  )
}
