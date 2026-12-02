import { ClipboardCheck, History, LayoutDashboard, Scale, ShieldCheck, ShoppingBag, ShoppingCart, SlidersHorizontal, Truck, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  badge?: 'cart' | 'approvals'
  group: 'Shop' | 'Seller' | 'Protection' | 'Account'
}

export const NAV: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, group: 'Shop' },
  { to: '/shop', label: 'Smart Shop', icon: ShoppingBag, group: 'Shop' },
  { to: '/compare', label: 'Compare', icon: Scale, group: 'Shop' },
  { to: '/cart', label: 'Cart', icon: ShoppingCart, badge: 'cart', group: 'Shop' },
  { to: '/seller', label: 'Seller Dashboard', icon: ShoppingBag, group: 'Seller' },
  { to: '/approvals', label: 'Approvals', icon: ClipboardCheck, badge: 'approvals', group: 'Protection' },
  { to: '/orders', label: 'Protected Orders', icon: ShieldCheck, group: 'Protection' },
  { to: '/tracking', label: 'Order Tracking', icon: Truck, group: 'Protection' },
  { to: '/wallet', label: 'Wallet & Protection', icon: Wallet, group: 'Account' },
  { to: '/activity', label: 'Activity History', icon: History, group: 'Account' },
  { to: '/settings', label: 'Settings', icon: SlidersHorizontal, group: 'Account' },
]

export const isActivePath = (current: string, to: string): boolean =>
  to === '/' ? current === '/' : current === to || current.startsWith(`${to}/`)
