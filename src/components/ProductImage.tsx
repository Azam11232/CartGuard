import { useMemo, useState } from 'react'
import type { ArtKind, Product } from '@/types'
import type { ProductPhoto } from '@/data/photos'
import { catalogProducts } from '@/data/catalog'
import { useStore } from '@/store/AppStore'
import { ProductArt } from './ProductArt'
import { cx } from './ui/primitives'

interface Props {
  /** Used to resolve a catalog image when no snapshot photo was passed. */
  productId: string
  title: string
  art: ArtKind
  tone: string
  photo?: ProductPhoto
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
export function ProductImage({ productId, title, art, tone, photo, className, hoverZoom, priority, closeup }: Props) {
  const { state } = useStore()
  const resolvedPhoto = useMemo(
    () => photo ?? catalogProducts(state.marketplace).find((product) => product.id === productId)?.photo,
    [productId, photo, state.marketplace],
  )
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const loading = !!resolvedPhoto && loadedSrc !== resolvedPhoto.src

  if (!resolvedPhoto || failedSrc === resolvedPhoto.src) {
    return (
      <div className={cx('flex h-full w-full items-center justify-center bg-surface p-[12%]', className)}>
        <ProductArt kind={art} tone={tone} label={title} />
      </div>
    )
  }

  return (
    <div className={cx('relative h-full w-full overflow-hidden bg-surface', loading && 'cg-shimmer', className)}>
      <div className={cx('h-full w-full', hoverZoom && 'transition-transform duration-500 ease-out group-hover:scale-[1.05]')}>
        <img
          src={resolvedPhoto.src}
          alt={title}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setLoadedSrc(resolvedPhoto.src)}
          onError={() => setFailedSrc(resolvedPhoto.src)}
          className={cx('h-full w-full object-cover transition-opacity duration-300', loading ? 'opacity-0' : 'opacity-100')}
          style={{
            objectPosition: resolvedPhoto.pos ?? '50% 50%',
            transform: resolvedPhoto.zoom || closeup ? `scale(${(resolvedPhoto.zoom ?? 1) * (closeup ? 1.7 : 1)})` : undefined,
            transformOrigin: resolvedPhoto.focus ?? '50% 50%',
          }}
        />
      </div>
    </div>
  )
}

export const productImageProps = (p: Pick<Product, 'id' | 'title' | 'art' | 'tone' | 'photo'>) => ({
  productId: p.id,
  title: p.title,
  art: p.art,
  tone: p.tone,
  photo: p.photo,
})
