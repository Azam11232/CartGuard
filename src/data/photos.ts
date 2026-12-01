/**
 * Product photography. Files live in /public/products and come from Pexels
 * (free to use under the Pexels License). Where one frame shows a keyboard
 * and mouse together, `zoom` and `focus` crop in on the product being sold.
 * Photos show real devices, so a brand mark may be visible on some of them.
 */
export interface ProductPhoto {
  src: string
  /** CSS object-position, e.g. "50% 30%" */
  pos?: string
  /** Scale applied around `focus` (default 1) */
  zoom?: number
  /** transform-origin for the zoom */
  focus?: string
  /** Page the photo came from */
  source: string
}

const px = (id: number, extra: Partial<ProductPhoto> = {}): ProductPhoto => ({
  src: `/products/p${id}.jpg`,
  source: `https://www.pexels.com/photo/${id}/`,
  ...extra,
})

export const PHOTOS: Record<string, ProductPhoto> = {
  'aurora-over-ear': px(11199906),
  'pulsebeat-bass': px(3394654, { pos: '50% 60%' }),
  'nimbus-anc': px(3945667),
  'studio-pro': px(35235991, { pos: '50% 55%' }),
  'monitor-wired': px(3945667, { zoom: 1.8, focus: '34% 58%' }),
  'aero-buds-neo': px(30608591, { pos: '60% 50%' }),
  'aero-buds-anc': px(7586239, { pos: '50% 60%' }),
  'cuboid-speaker': px(374753, { zoom: 1.6, focus: '22% 78%' }),
  'tempo-s2': px(14691504, { pos: '50% 62%' }),
  'pulse-band-5': px(9130515, { pos: '50% 60%' }),
  'orbit-ultra': px(12307366, { zoom: 2, focus: '48% 52%' }),
  'keystone-wireless': px(20510031, { pos: '50% 50%' }),
  'tkl-mechanical': px(20510021),
  'glide-silent': px(20510015, { zoom: 2.5, focus: '73% 22%' }),
  'ergo-vertical': px(20509992, { zoom: 2.6, focus: '88% 52%' }),
  'lumen-powerbank': px(4072683, { pos: '30% 40%' }),
  'halo-desk-lamp': px(8263858),
  'aurora-table-lamp': px(8534172, { pos: '80% 60%', zoom: 1.4, focus: '78% 62%' }),
  'brew-kettle': px(10965748),
  'thermo-bottle': px(2832062, { pos: '50% 45%' }),
  'flex-mat-6': px(6339715, { zoom: 1.7, focus: '25% 62%' }),
  'progrip-mat-8': px(8032758),
  'stride-everyday': px(1461048),
  'trail-run': px(14174469),
  'metro-backpack': px(3731256, { zoom: 1.45, focus: '50% 78%' }),
  'voyager-35': px(16359302, { pos: '50% 40%' }),
}
