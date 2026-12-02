import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Eye, Scale, Send, Sparkles, Trash2 } from 'lucide-react'
import type { ChatRecommendation } from '@/types'
import { catalogProducts } from '@/data/catalog'
import { money } from '@/lib/format'
import { Link, useRouter } from '@/lib/router'
import { useStore } from '@/store/AppStore'
import { Thumb } from './ui/bits'
import { EASE, Skeleton } from './ui/motion'
import { Badge, Button, cx } from './ui/primitives'

const SUGGESTIONS = [
  'Find me wireless headphones under ₹3,000',
  'Smartwatch under ₹4,000',
  'Laptop backpack under ₹3,000',
  'Yoga mat under ₹1,200',
]

function Recommendation({ rec, budget, index }: { rec: ChatRecommendation; budget: number | null; index: number }) {
  const { state, actions } = useStore()
  const { navigate } = useRouter()
  const catalog = useMemo(() => catalogProducts(state.marketplace), [state.marketplace])
  const product = catalog.find((item) => item.id === rec.productId)
  if (!product) return null
  const comparing = state.compare.includes(product.id)

  const choose = () => {
    const id = actions.requestPurchase(product.id, { budget, source: 'assistant' })
    if (id) navigate(`/approvals/${id}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE, delay: 0.06 * index }}
      className="neu-card-sm flex flex-col p-4"
    >
      <div className="flex items-start gap-3">
        <Thumb item={product} size="md" />
        <div className="min-w-0 flex-1">
          <Badge tone={rec.label === 'Best match' ? 'accent' : 'neutral'}>{rec.label}</Badge>
          <p className="mt-1.5 text-sm font-semibold leading-snug text-ink">{product.title}</p>
          <p className="tnum font-display text-lg font-semibold text-ink">{money(product.price)}</p>
        </div>
      </div>
      <ul className="mt-3 flex-1 space-y-1.5">
        {rec.reasons.map((r) => (
          <li key={r} className="flex gap-2 text-[13px] leading-snug text-ink-3">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" aria-hidden />
            {r}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="primary" size="sm" icon={ArrowRight} onClick={choose}>
          Choose this
        </Button>
        <Button size="sm" icon={Scale} aria-pressed={comparing} onClick={() => actions.toggleCompare(product.id)}>
          {comparing ? 'Comparing' : 'Compare'}
        </Button>
        <Link to={`/shop/${product.id}`} className="neu-btn neu-btn-sm">
          <Eye className="h-4 w-4" aria-hidden />
          Details
        </Link>
      </div>
    </motion.div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-2.5 text-sm text-ink-3" role="status" aria-label="Searching the catalog">
      <span className="flex items-center gap-1 rounded-full bg-surface px-3 py-2 shadow-raised-xs" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 animate-dot-bounce rounded-full bg-accent" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </span>
      Searching the catalog...
    </div>
  )
}

export function AssistantPanel({ className }: { className?: string }) {
  const { state, assistantThinking, actions } = useStore()
  const [text, setText] = useState('')
  const scroller = useRef<HTMLDivElement>(null)
  const hasChat = state.chat.length > 0 || assistantThinking

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [state.chat.length, assistantThinking])

  const send = (q: string) => {
    const v = q.trim()
    if (!v || assistantThinking) return
    setText('')
    void actions.ask(v)
  }

  return (
    <section aria-label="Smart Shopping Assistant" className={cx('neu-card p-5 sm:p-6', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-solid text-white shadow-accent">
            <Sparkles className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Smart Shopping Assistant</h2>
            <p className="text-[13px] text-ink-3">Describe what you need and your budget. Matching runs locally on the demo catalog.</p>
          </div>
        </div>
        {state.chat.length > 0 && (
          <button type="button" onClick={actions.clearChat} aria-label="Clear conversation" title="Clear conversation" className="neu-icon-btn !h-10 !w-10">
            <Trash2 className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>

      <form
        className="mt-5 flex gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          send(text)
        }}
      >
        <label className="sr-only" htmlFor="assistant-input">
          Ask the shopping assistant
        </label>
        <input
          id="assistant-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. wireless headphones under ₹3,000"
          className="neu-input"
          autoComplete="off"
        />
        <button type="submit" aria-label="Send" disabled={!text.trim() || assistantThinking} className="neu-icon-btn neu-btn-primary !h-[50px] !w-[50px]">
          <Send className="h-[18px] w-[18px]" aria-hidden />
        </button>
      </form>

      <div className="neu-scroll -mx-1 mt-3.5 flex gap-2.5 overflow-x-auto px-1 pb-2 pt-1" role="group" aria-label="Suggested searches">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => send(s)} disabled={assistantThinking} className="neu-chip shrink-0">
            {s}
          </button>
        ))}
      </div>

      <AnimatePresence initial={false}>
        {hasChat && (
          <motion.div
            key="conversation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="overflow-hidden"
          >
            <div ref={scroller} className="neu-well neu-scroll mt-3 max-h-[520px] space-y-4 overflow-y-auto p-4" aria-live="polite">
              {state.chat.map((m) =>
                m.role === 'user' ? (
                  <motion.div key={m.id} className="flex justify-end" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: EASE }}>
                    <p className="max-w-[88%] rounded-[18px] rounded-br-md bg-accent-solid px-4 py-2.5 text-sm text-white shadow-accent">{m.text}</p>
                  </motion.div>
                ) : (
                  <motion.div key={m.id} className="space-y-3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: EASE }}>
                    <p className="max-w-[760px] rounded-[18px] rounded-bl-md bg-surface px-4 py-3 text-sm leading-relaxed text-ink shadow-raised-xs">{m.text}</p>
                    {m.results && m.results.length > 0 && (
                      <div className="grid gap-3 md:grid-cols-2">
                        {m.results.map((r, i) => (
                          <Recommendation key={r.productId} rec={r} budget={m.budget ?? null} index={i} />
                        ))}
                      </div>
                    )}
                    {m.results && m.results.length > 1 && state.compare.length >= 2 && (
                      <Link to="/compare" className="neu-btn neu-btn-sm">
                        <Scale className="h-4 w-4" aria-hidden />
                        Open comparison ({state.compare.length})
                      </Link>
                    )}
                  </motion.div>
                ),
              )}
              {assistantThinking && (
                <div className="space-y-3">
                  <TypingIndicator />
                  <div className="grid gap-3 md:grid-cols-2" aria-hidden>
                    {[0, 1].map((i) => (
                      <div key={i} className="neu-card-sm flex items-start gap-3 p-4">
                        <Skeleton className="h-14 w-14 shrink-0" />
                        <div className="flex-1 space-y-2.5 pt-1">
                          <Skeleton className="h-3 w-1/3" />
                          <Skeleton className="h-4 w-4/5" />
                          <Skeleton className="h-3 w-3/5" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
