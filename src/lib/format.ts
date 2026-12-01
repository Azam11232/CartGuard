const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** Format a rupee amount, e.g. ₹2,499. */
export function money(value: number): string {
  return inr.format(Math.round(value))
}

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const dateTimeFmt = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
})
const longDateFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

export const formatDate = (at: number) => dateFmt.format(new Date(at))
export const formatDateTime = (at: number) => dateTimeFmt.format(new Date(at))
export const formatLongDate = (at: number) => longDateFmt.format(new Date(at))

export function timeAgo(at: number, now = Date.now()): string {
  const diff = Math.max(0, now - at)
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'Just now'
  if (min < 60) return `${min} min ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr} hr ago`
  const days = Math.floor(hr / 24)
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`
  return formatDate(at)
}

export const DAY_MS = 24 * 60 * 60 * 1000

export function shortId(id: string): string {
  return id.split('-').slice(-1)[0].toUpperCase()
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`
}

export function greeting(now = new Date()): string {
  const h = now.getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

/** "Good afternoon, Sam" or just "Good afternoon" when no name is set. */
export function welcomeLine(name: string, now = new Date()): string {
  const n = name.trim()
  return n ? `${greeting(now)}, ${n}` : greeting(now)
}

/** "Today", "Yesterday" or a short date, for grouping history by day. */
export function dayLabel(at: number, now = Date.now()): string {
  const d = new Date(at)
  const today = new Date(now)
  if (d.toDateString() === today.toDateString()) return 'Today'
  const y = new Date(now)
  y.setDate(today.getDate() - 1)
  return d.toDateString() === y.toDateString() ? 'Yesterday' : formatLongDate(at)
}
