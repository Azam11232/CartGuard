import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Maximize2, Image as ImageIcon, PenTool } from 'lucide-react'
import type { Product } from '@/types'
import { ProductArt } from './ProductArt'
import { ProductImage, productImageProps } from './ProductImage'
import { DUR, EASE } from './ui/motion'
import { cx } from './ui/primitives'

type View = 'photo' | 'closeup' | 'drawing'

const VIEWS: Array<{ id: View; label: string; icon: typeof ImageIcon }> = [
  { id: 'photo', label: 'Product photo', icon: ImageIcon },
  { id: 'closeup', label: 'Close-up', icon: Maximize2 },
  { id: 'drawing', label: 'Studio drawing', icon: PenTool },
]

/** Large stage plus selectable views of the same product. */
export function ProductGallery({ product, dimmed }: { product: Product; dimmed?: boolean }) {
  const [view, setView] = useState<View>('photo')
  return (
    <div>
      <div className="neu-well p-2.5 sm:p-3">
        <div className={cx('relative aspect-[4/3] overflow-hidden rounded-[18px] bg-surface', dimmed && 'opacity-60 grayscale')}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={view}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DUR.base, ease: EASE }}
            >
              {view === 'drawing' ? (
                <div className="flex h-full w-full items-center justify-center bg-surface p-[10%]">
                  <ProductArt kind={product.art} tone={product.tone} label={product.title} />
                </div>
              ) : (
                <ProductImage {...productImageProps(product)} priority closeup={view === 'closeup'} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3" role="group" aria-label="Product views">
        {VIEWS.map((v) => {
          const active = view === v.id
          return (
            <button
              key={v.id}
              type="button"
              aria-pressed={active}
              onClick={() => setView(v.id)}
              className={cx(
                'neu-focus flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-ctl px-2 text-[12px] font-semibold transition-[box-shadow,color,background-color] duration-200',
                active ? 'bg-well text-accent shadow-inset' : 'bg-surface text-ink-3 shadow-raised-xs hover:text-ink',
              )}
            >
              <v.icon className="h-4 w-4" aria-hidden />
              {v.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
