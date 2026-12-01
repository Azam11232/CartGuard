import type { Availability, ArtKind, CategoryId, Merchant, Product } from '@/types'
import { PHOTOS } from './photos'

export const CATEGORIES: Array<{ id: CategoryId; label: string }> = [
  { id: 'audio', label: 'Audio' },
  { id: 'wearables', label: 'Wearables' },
  { id: 'computing', label: 'Computing' },
  { id: 'home', label: 'Home & Kitchen' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'fitness', label: 'Fitness' },
]

export const MERCHANTS: Merchant[] = [
  { id: 'soundhaven', name: 'SoundHaven', city: 'Bengaluru', since: 2017, rating: 4.6, blurb: 'Audio specialists with a 7-day return window.' },
  { id: 'gadgetgrove', name: 'Gadget Grove', city: 'Hyderabad', since: 2015, rating: 4.4, blurb: 'Everyday electronics and desk accessories.' },
  { id: 'urbannest', name: 'UrbanNest', city: 'Pune', since: 2019, rating: 4.5, blurb: 'Considered essentials for home and kitchen.' },
  { id: 'stridelab', name: 'StrideLab', city: 'Mumbai', since: 2016, rating: 4.3, blurb: 'Footwear and carry gear, tested on the move.' },
  { id: 'fitform', name: 'FitForm Store', city: 'Chennai', since: 2018, rating: 4.7, blurb: 'Training and recovery equipment.' },
]

export const getMerchant = (id: string): Merchant =>
  MERCHANTS.find((m) => m.id === id) ?? { id, name: 'Unknown merchant', city: '', since: 0, rating: 0, blurb: '' }

interface Seed {
  id: string
  title: string
  category: CategoryId
  price: number
  description: string
  specs: Array<[string, string]>
  highlights: string[]
  tags: string[]
  merchantId: string
  rating: number
  reviews: number
  deliveryDays: number
  art: ArtKind
  tone: string
  stock?: number
}

const NAVY = '#26344F'
const BLUE = '#4666D5'
const SLATE = '#6B7C99'
const TEAL = '#3C8F9E'
const SAND = '#C9A27A'
const ROSE = '#B9707A'
const SAGE = '#6E9A86'

const build = (s: Seed): Product => {
  const stock = s.stock ?? 40
  const availability: Availability = stock === 0 ? 'out_of_stock' : stock <= 5 ? 'low_stock' : 'in_stock'
  return { ...s, stock, availability, photo: PHOTOS[s.id] }
}

export const PRODUCTS: Product[] = [
  {
    id: 'aurora-over-ear',
    title: 'Aurora Wireless Over-Ear Headphones',
    category: 'audio',
    price: 2499,
    description: 'Balanced, warm sound with plush memory-foam cushions and a 30-hour battery that comfortably outlasts a work week of commutes.',
    specs: [['Connectivity', 'Bluetooth 5.3'], ['Battery', '30 hours'], ['Drivers', '40 mm dynamic'], ['Weight', '248 g'], ['Charging', 'USB-C, 10 min = 5 hrs']],
    highlights: ['30-hour battery', 'Bluetooth 5.3', 'Memory-foam cushions'],
    tags: ['wireless', 'bluetooth', 'headphones', 'over-ear', 'headphone'],
    merchantId: 'soundhaven', rating: 4.5, reviews: 1280, deliveryDays: 3, art: 'headphones', tone: NAVY,
  },
  {
    id: 'pulsebeat-bass',
    title: 'PulseBeat Bass Wireless Headphones',
    category: 'audio',
    price: 1799,
    description: 'Punchy bass-forward tuning in a foldable frame. Built for gym bags, bus rides and long playlists.',
    specs: [['Connectivity', 'Bluetooth 5.2'], ['Battery', '40 hours'], ['Drivers', '40 mm bass boost'], ['Weight', '230 g'], ['Charging', 'USB-C']],
    highlights: ['40-hour battery', 'Bass boost mode', 'Foldable design'],
    tags: ['wireless', 'bluetooth', 'headphones', 'bass', 'foldable', 'headphone'],
    merchantId: 'gadgetgrove', rating: 4.2, reviews: 3410, deliveryDays: 2, art: 'headphones', tone: BLUE,
  },
  {
    id: 'nimbus-anc',
    title: 'Nimbus ANC Wireless Headphones',
    category: 'audio',
    price: 2899,
    description: 'Hybrid active noise cancellation that softens engines and open offices, with a clear transparency mode for announcements.',
    specs: [['Connectivity', 'Bluetooth 5.3'], ['Noise control', 'Hybrid ANC + transparency'], ['Battery', '35 hours (ANC off)'], ['Weight', '255 g'], ['Charging', 'USB-C fast charge']],
    highlights: ['Active noise cancellation', 'Transparency mode', '35-hour battery'],
    tags: ['wireless', 'bluetooth', 'headphones', 'anc', 'noise cancelling', 'noise cancellation', 'headphone'],
    merchantId: 'soundhaven', rating: 4.6, reviews: 842, deliveryDays: 3, art: 'headphones', tone: SLATE,
  },
  {
    id: 'studio-pro',
    title: 'Studio Pro Wireless Headphones',
    category: 'audio',
    price: 4999,
    description: 'Reference-style tuning with a dual-mode connection for low-latency listening and wired fallback.',
    specs: [['Connectivity', 'Bluetooth 5.3 + 3.5 mm'], ['Battery', '45 hours'], ['Drivers', '50 mm planar-style'], ['Weight', '290 g'], ['Codec', 'AAC, SBC, LDAC']],
    highlights: ['LDAC high-res codec', '45-hour battery', 'Wired fallback'],
    tags: ['wireless', 'bluetooth', 'headphones', 'premium', 'headphone'],
    merchantId: 'soundhaven', rating: 4.7, reviews: 391, deliveryDays: 4, art: 'headphones', tone: NAVY, stock: 4,
  },
  {
    id: 'monitor-wired',
    title: 'Monitor M1 Wired Studio Headphones',
    category: 'audio',
    price: 1299,
    description: 'Closed-back wired headphones with a flat response for mixing, editing and focused listening.',
    specs: [['Connectivity', 'Wired 3.5 mm + 6.3 mm adapter'], ['Cable', '3 m detachable'], ['Drivers', '45 mm'], ['Weight', '270 g']],
    highlights: ['Flat studio response', 'Detachable cable'],
    tags: ['wired', 'headphones', 'studio', 'headphone'],
    merchantId: 'soundhaven', rating: 4.4, reviews: 612, deliveryDays: 3, art: 'headphones', tone: SAND,
  },
  {
    id: 'aero-buds-neo',
    title: 'Aero Buds Neo True Wireless Earbuds',
    category: 'audio',
    price: 1499,
    description: 'Compact true wireless earbuds with a pocketable case and a secure, lightweight fit.',
    specs: [['Connectivity', 'Bluetooth 5.3'], ['Battery', '8 hrs + 24 hrs case'], ['Water resistance', 'IPX4'], ['Weight', '4.5 g per bud']],
    highlights: ['32 hours with case', 'IPX4 splash resistant'],
    tags: ['wireless', 'bluetooth', 'earbuds', 'tws', 'earphones'],
    merchantId: 'gadgetgrove', rating: 4.1, reviews: 5120, deliveryDays: 2, art: 'earbuds', tone: TEAL,
  },
  {
    id: 'aero-buds-anc',
    title: 'Aero Buds ANC Pro Earbuds',
    category: 'audio',
    price: 3499,
    description: 'Adaptive noise cancelling earbuds with spatial audio and wireless charging case.',
    specs: [['Connectivity', 'Bluetooth 5.4'], ['Noise control', 'Adaptive ANC'], ['Battery', '7 hrs + 28 hrs case'], ['Water resistance', 'IPX5']],
    highlights: ['Adaptive ANC', 'Wireless charging case', 'IPX5'],
    tags: ['wireless', 'bluetooth', 'earbuds', 'anc', 'noise cancelling', 'tws', 'earphones'],
    merchantId: 'gadgetgrove', rating: 4.5, reviews: 977, deliveryDays: 3, art: 'earbuds', tone: NAVY,
  },
  {
    id: 'cuboid-speaker',
    title: 'Cuboid Portable Bluetooth Speaker',
    category: 'audio',
    price: 2199,
    description: 'A rugged, room-filling speaker with 360-degree sound and a 15-hour battery.',
    specs: [['Output', '20 W stereo'], ['Battery', '15 hours'], ['Water resistance', 'IP67'], ['Connectivity', 'Bluetooth 5.3, pairs two units']],
    highlights: ['IP67 water and dust proof', '15-hour battery', 'Pairs two speakers'],
    tags: ['wireless', 'bluetooth', 'speaker', 'portable'],
    merchantId: 'soundhaven', rating: 4.4, reviews: 2210, deliveryDays: 3, art: 'speaker', tone: SAGE,
  },
  {
    id: 'tempo-s2',
    title: 'Tempo S2 Smartwatch',
    category: 'wearables',
    price: 3999,
    description: 'Bright AMOLED display, built-in GPS and seven-day battery in a slim aluminium case.',
    specs: [['Display', '1.45" AMOLED'], ['Battery', 'Up to 7 days'], ['Sensors', 'Heart rate, SpO2, GPS'], ['Water resistance', '5 ATM']],
    highlights: ['Built-in GPS', '7-day battery', '5 ATM water resistance'],
    tags: ['smartwatch', 'watch', 'gps', 'fitness', 'wearable'],
    merchantId: 'gadgetgrove', rating: 4.3, reviews: 1745, deliveryDays: 3, art: 'watch', tone: NAVY,
  },
  {
    id: 'pulse-band-5',
    title: 'Pulse Fit Band 5',
    category: 'wearables',
    price: 1999,
    description: 'Lightweight fitness band with sleep scoring, 24/7 heart rate and a 14-day battery.',
    specs: [['Display', '1.1" AMOLED'], ['Battery', 'Up to 14 days'], ['Sensors', 'Heart rate, SpO2'], ['Water resistance', '5 ATM']],
    highlights: ['14-day battery', 'Sleep tracking', 'Featherlight 24 g'],
    tags: ['band', 'fitness', 'tracker', 'wearable', 'smartband'],
    merchantId: 'fitform', rating: 4.2, reviews: 2890, deliveryDays: 2, art: 'band', tone: ROSE,
  },
  {
    id: 'orbit-ultra',
    title: 'Orbit Ultra Smartwatch',
    category: 'wearables',
    price: 7499,
    description: 'Titanium-look rugged smartwatch with dual-band GPS, offline maps and a two-week battery.',
    specs: [['Display', '1.5" sapphire-style AMOLED'], ['Battery', 'Up to 14 days'], ['GPS', 'Dual-band'], ['Water resistance', '10 ATM']],
    highlights: ['Dual-band GPS', 'Offline maps', '10 ATM'],
    tags: ['smartwatch', 'watch', 'gps', 'premium', 'wearable'],
    merchantId: 'gadgetgrove', rating: 4.6, reviews: 318, deliveryDays: 4, art: 'watch', tone: SLATE, stock: 0,
  },
  {
    id: 'keystone-wireless',
    title: 'Keystone Quiet Full-Size Keyboard',
    category: 'computing',
    price: 2299,
    description: 'Full-size, low-noise keyboard with soft-touch keys and a plug-and-play USB cable. Built for long days of typing.',
    specs: [['Connectivity', 'USB wired, 1.5 m cable'], ['Layout', 'Full size with numpad'], ['Keys', 'Quiet low-profile'], ['Compatibility', 'Windows, macOS, Linux']],
    highlights: ['Plug and play', 'Quiet low-profile keys'],
    tags: ['wired', 'keyboard', 'desk', 'office'],
    merchantId: 'gadgetgrove', rating: 4.3, reviews: 1160, deliveryDays: 3, art: 'keyboard', tone: SLATE,
  },
  {
    id: 'tkl-mechanical',
    title: 'Forge Backlit Keyboard',
    category: 'computing',
    price: 5499,
    description: 'A sturdy full-size keyboard with a white backlight, a spill-resistant deck and a braided cable.',
    specs: [['Layout', 'Full size, 104 keys'], ['Backlight', 'White, 3 levels'], ['Connectivity', 'USB wired'], ['Build', 'Spill-resistant deck']],
    highlights: ['Adjustable backlight', 'Spill-resistant deck'],
    tags: ['wired', 'keyboard', 'backlit', 'desk'],
    merchantId: 'gadgetgrove', rating: 4.7, reviews: 540, deliveryDays: 4, art: 'keyboard', tone: NAVY,
  },
  {
    id: 'glide-silent',
    title: 'Glide Silent Mouse',
    category: 'computing',
    price: 899,
    description: 'Whisper-quiet clicks and a comfortable contoured shell, with a precise optical sensor.',
    specs: [['Connectivity', 'USB wired, 1.4 m cable'], ['Sensor', '1600 DPI optical'], ['Buttons', '3, silent clicks'], ['Weight', '82 g']],
    highlights: ['Silent clicks', 'Plug and play'],
    tags: ['wired', 'mouse', 'desk', 'office'],
    merchantId: 'gadgetgrove', rating: 4.4, reviews: 4300, deliveryDays: 2, art: 'mouse', tone: TEAL,
  },
  {
    id: 'ergo-vertical',
    title: 'Ergo Comfort Mouse',
    category: 'computing',
    price: 1599,
    description: 'A contoured, right-hand shape that keeps your wrist relaxed through long workdays.',
    specs: [['Connectivity', 'USB wired, 1.5 m cable'], ['Sensor', '2400 DPI optical'], ['Shape', 'Contoured, right-handed'], ['Weight', '95 g']],
    highlights: ['Contoured grip', '2400 DPI sensor'],
    tags: ['wired', 'mouse', 'ergonomic', 'desk'],
    merchantId: 'gadgetgrove', rating: 4.3, reviews: 735, deliveryDays: 3, art: 'mouse', tone: SAND,
  },
  {
    id: 'lumen-powerbank',
    title: 'Lumen 20000 mAh USB-C Power Bank',
    category: 'computing',
    price: 1899,
    description: '65 W USB-C Power Delivery that can top up a laptop, plus a digital charge readout.',
    specs: [['Capacity', '20,000 mAh'], ['Output', '65 W USB-C PD'], ['Ports', '2x USB-C, 1x USB-A'], ['Weight', '420 g']],
    highlights: ['65 W laptop charging', 'Digital readout'],
    tags: ['powerbank', 'charger', 'usb-c', 'travel'],
    merchantId: 'gadgetgrove', rating: 4.5, reviews: 2020, deliveryDays: 2, art: 'powerbank', tone: BLUE,
  },
  {
    id: 'halo-desk-lamp',
    title: 'Halo Articulated Desk Lamp',
    category: 'home',
    price: 1299,
    description: 'Flicker-free LED lamp on an adjustable arm, with five colour temperatures and a weighted base.',
    specs: [['Light', '5 colour temperatures'], ['Brightness', '5 levels'], ['Arm', 'Adjustable, 2 joints'], ['Power', 'Mains adapter']],
    highlights: ['Flicker-free light', 'Adjustable arm'],
    tags: ['lamp', 'desk', 'lighting', 'led', 'office'],
    merchantId: 'urbannest', rating: 4.4, reviews: 980, deliveryDays: 3, art: 'lamp', tone: SAND,
  },
  {
    id: 'aurora-table-lamp',
    title: 'Aurora Smart Table Lamp',
    category: 'home',
    price: 2799,
    description: 'App-free ambient lamp with warm-to-cool tuning, scheduled wake-up light and a linen-textured shade.',
    specs: [['Light', '2200 K to 6500 K'], ['Control', 'Touch + wake-up schedule'], ['Shade', 'Linen texture'], ['Power', 'Mains adapter']],
    highlights: ['Wake-up light schedule', 'Warm-to-cool tuning'],
    tags: ['lamp', 'smart', 'lighting', 'bedroom'],
    merchantId: 'urbannest', rating: 4.5, reviews: 214, deliveryDays: 4, art: 'lamp', tone: SLATE,
  },
  {
    id: 'brew-kettle',
    title: 'Brew Electric Kettle 1.5 L',
    category: 'home',
    price: 1199,
    description: 'Clear glass kettle with a stainless base, auto shut-off, boil-dry protection and a cool-touch handle.',
    specs: [['Capacity', '1.5 L'], ['Power', '1800 W'], ['Body', 'Borosilicate glass, steel base'], ['Safety', 'Auto shut-off, boil-dry protection']],
    highlights: ['Auto shut-off', 'Rapid 4-minute boil'],
    tags: ['kettle', 'kitchen', 'electric'],
    merchantId: 'urbannest', rating: 4.3, reviews: 3880, deliveryDays: 2, art: 'kettle', tone: SLATE,
  },
  {
    id: 'thermo-bottle',
    title: 'Thermo Steel Bottle 1 L',
    category: 'fitness',
    price: 799,
    description: 'Double-wall vacuum insulated bottle that keeps drinks cold for 24 hours or hot for 12.',
    specs: [['Capacity', '1 litre'], ['Insulation', 'Vacuum, double wall'], ['Cold / Hot', '24 hrs / 12 hrs'], ['Lid', 'Leak-proof screw cap']],
    highlights: ['24-hour cold retention', 'Leak-proof lid'],
    tags: ['bottle', 'steel', 'insulated', 'gym', 'travel'],
    merchantId: 'fitform', rating: 4.6, reviews: 6120, deliveryDays: 2, art: 'bottle', tone: TEAL,
  },
  {
    id: 'flex-mat-6',
    title: 'Flex Yoga Mat 6 mm',
    category: 'fitness',
    price: 999,
    description: 'Dense, non-slip natural-rubber mat with alignment guides and a carry strap.',
    specs: [['Thickness', '6 mm'], ['Size', '183 x 61 cm'], ['Material', 'Natural rubber, PU top'], ['Weight', '1.9 kg']],
    highlights: ['Non-slip surface', 'Carry strap included'],
    tags: ['yoga', 'mat', 'gym', 'exercise'],
    merchantId: 'fitform', rating: 4.5, reviews: 1890, deliveryDays: 3, art: 'mat', tone: SAGE,
  },
  {
    id: 'progrip-mat-8',
    title: 'ProGrip Yoga Mat 8 mm',
    category: 'fitness',
    price: 1599,
    description: 'Extra-cushioned mat for joint comfort, with a closed-cell surface that resists sweat.',
    specs: [['Thickness', '8 mm'], ['Size', '183 x 66 cm'], ['Material', 'TPE, closed-cell'], ['Weight', '1.4 kg']],
    highlights: ['Extra cushioning', 'Sweat resistant'],
    tags: ['yoga', 'mat', 'gym', 'exercise', 'pilates'],
    merchantId: 'fitform', rating: 4.4, reviews: 760, deliveryDays: 3, art: 'mat', tone: BLUE,
  },
  {
    id: 'stride-everyday',
    title: 'Stride Everyday Sneakers',
    category: 'fashion',
    price: 3299,
    description: 'Clean low-top sneakers with breathable knit uppers and a cushioned, flexible sole.',
    specs: [['Upper', 'Breathable knit'], ['Sole', 'EVA cushioned rubber'], ['Fit', 'True to size'], ['Sizes', 'UK 6 to 11']],
    highlights: ['Breathable knit', 'All-day cushioning'],
    tags: ['sneakers', 'shoes', 'footwear', 'casual'],
    merchantId: 'stridelab', rating: 4.2, reviews: 2470, deliveryDays: 4, art: 'sneakers', tone: NAVY,
  },
  {
    id: 'trail-run',
    title: 'Trail Run Performance Sneakers',
    category: 'fashion',
    price: 5999,
    description: 'Grippy lugged outsole and a rock plate for confident running on mixed terrain.',
    specs: [['Upper', 'Ripstop mesh'], ['Sole', 'Lugged rubber, rock plate'], ['Drop', '6 mm'], ['Sizes', 'UK 6 to 12']],
    highlights: ['Lugged trail grip', 'Rock plate protection'],
    tags: ['sneakers', 'shoes', 'running', 'trail', 'footwear'],
    merchantId: 'stridelab', rating: 4.5, reviews: 433, deliveryDays: 5, art: 'sneakers', tone: ROSE, stock: 3,
  },
  {
    id: 'metro-backpack',
    title: 'Metro Commuter Backpack 25 L',
    category: 'fashion',
    price: 2499,
    description: 'Water-resistant commuter pack with a padded 15.6" laptop sleeve and hidden anti-theft pocket.',
    specs: [['Capacity', '25 litres'], ['Laptop', 'Up to 15.6"'], ['Fabric', 'Water-resistant 600D'], ['Weight', '780 g']],
    highlights: ['Padded laptop sleeve', 'Water-resistant fabric'],
    tags: ['backpack', 'bag', 'laptop', 'commute'],
    merchantId: 'stridelab', rating: 4.4, reviews: 1530, deliveryDays: 4, art: 'backpack', tone: SLATE,
  },
  {
    id: 'voyager-35',
    title: 'Voyager 35 L Travel Backpack',
    category: 'fashion',
    price: 4299,
    description: 'Carry-on friendly travel pack with a clamshell opening, compression straps and a rain cover.',
    specs: [['Capacity', '35 litres'], ['Opening', 'Clamshell'], ['Extras', 'Rain cover, compression straps'], ['Weight', '1.1 kg']],
    highlights: ['Carry-on friendly', 'Rain cover included'],
    tags: ['backpack', 'bag', 'travel'],
    merchantId: 'stridelab', rating: 4.6, reviews: 289, deliveryDays: 5, art: 'backpack', tone: TEAL,
  },
].map((p) => build(p as Seed))

export const getProduct = (id: string): Product | undefined => PRODUCTS.find((p) => p.id === id)
export const categoryLabel = (id: CategoryId): string => CATEGORIES.find((c) => c.id === id)?.label ?? id
export const MAX_PRICE = Math.max(...PRODUCTS.map((p) => p.price))
