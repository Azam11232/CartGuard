import { useState } from 'react'
import type { ArtKind, Product } from '@/types'
import { getProduct } from '@/data/products'
import { ProductArt } from './ProductArt'
import { cx } from './ui/primitives'

interface Props {
  /** Product id; used to look up its photograph. */
  productId: string
  title: string
  art: ArtKind
  tone: string
  className?: string
  /** Gentle zoom when an ancestor with the `group` class is hovered. */
  hoverZoom?: boolean
  priority?: boolean
  /** Tighter crop for the gallery's close-up view. */
  closeup?: boolean
}

/**
 * Product photograph with a consistent frame. Photos are cropped to fill the
 * frame (object-cover). If a file ever fails to load, the original
 * illustration is shown instead so there is never a broken image.
 */
export function ProductImage({ productId, title, art, tone, className, hoverZoom, priority, closeup }: Props) {
  const photo = getProduct(productId)?.photo
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')

  if (!photo || state === 'failed') {
    return (
      <div className={cx('flex h-full w-full items-center justify-center bg-surface p-[12%]', className)}>
        <ProductArt kind={art} tone={tone} label={title} />
      </div>
    )
  }

  return (
    <div className={cx('relative h-full w-full overflow-hidden bg-surface', state === 'loading' && 'cg-shimmer', className)}>
      <div className={cx('h-full w-full', hoverZoom && 'transition-transform duration-500 ease-out group-hover:scale-[1.05]')}>
        <img
          src={photo.src}
          alt={title}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setState('ready')}
          onError={() => setState('failed')}
          className={cx('h-full w-full object-cover transition-opacity duration-300', state === 'ready' ? 'opacity-100' : 'opacity-0')}
          style={{
            objectPosition: photo.pos ?? '50% 50%',
            transform: photo.zoom || closeup ? `scale(${(photo.zoom ?? 1) * (closeup ? 1.7 : 1)})` : undefined,
            transformOrigin: photo.focus ?? '50% 50%',
          }}
        />
      </div>
    </div>
  )
}

export const productImageProps = (p: Pick<Product, 'id' | 'title' | 'art' | 'tone'>) => ({ productId: p.id, title: p.title, art: p.art, tone: p.tone })
