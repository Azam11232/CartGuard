import type { MarketplaceListing } from '@/types'

export const MAX_LISTING_IMAGE_CHARS = 450_000
export const MAX_MARKETPLACE_IMAGE_CHARS = 1_500_000
const MAX_SOURCE_IMAGE_BYTES = 10 * 1024 * 1024
const MAX_IMAGE_DIMENSION = 960

export function marketplaceImageSize(listings: MarketplaceListing[]): number {
  return listings.reduce((size, listing) => size + listing.image.length, 0)
}

export function validateListingImage(image: string): string | null {
  if (!image.startsWith('data:image/')) return 'Choose a valid image file.'
  if (image.length > MAX_LISTING_IMAGE_CHARS) return 'This image is too large after resizing. Choose a smaller image.'
  return null
}

export function resizeListingImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) return Promise.reject(new Error('Choose an image file.'))
  if (file.size > MAX_SOURCE_IMAGE_BYTES) return Promise.reject(new Error('Choose an image smaller than 10 MB.'))

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('The image file could not be read.'))
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('The image file could not be read.'))
        return
      }

      const image = new Image()
      image.onerror = () => reject(new Error('The selected image could not be decoded.'))
      image.onload = () => {
        const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('Your browser could not prepare this image.'))
          return
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const result = canvas.toDataURL('image/jpeg', 0.82)
        const issue = validateListingImage(result)
        if (issue) reject(new Error(issue))
        else resolve(result)
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
