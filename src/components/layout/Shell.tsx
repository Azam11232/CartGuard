import { Fragment, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutDashboard, MoreHorizontal, ShieldCheck, ShoppingBag, ShoppingCart, Store, X } from 'lucide-react'
import { Link, useRouter } from '@/lib/router'
import { useStore } from '@/store/AppStore'
import { cartCount } from '@/logic/cart'
import { money } from '@/lib/format'
import { Wordmark } from '@/components/ui/bits'
import { AnimatedNumber, DUR, EASE, PageTransition } from '@/components/ui/motion'
import { Button, DemoTag, cx } from '@/components/ui/primitives'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { NavPill } from './NavPill'
import { NAV, isActivePath, type NavItem } from './nav'

function useBadges() {
  const { state } = useStore()
  return {
    cart: cartCount(state.cart),
    approvals: state.approvals.filter((a) => a.status === 'pending').length,
  }
}

function MarketplaceModeControl() {
  const { state, actions } = useStore()
  const { path, navigate } = useRouter()
  const sellerMode = state.marketplace.mode === 'seller'
  return (
    <Button
      size="sm"
      icon={sellerMode ? ShoppingBag : Store}
      aria-label={sellerMode ? 'Switch to Demo Buyer mode' : 'Switch to Demo Seller mode'}
      onClick={() => {
        const mode = sellerMode ? 'buyer' : 'seller'
        actions.setMarketplaceMode(mode)
        if (mode === 'seller') navigate('/seller')
        else if (path.startsWith('/seller')) navigate('/shop')
      }}
    >
      {sellerMode ? 'Demo Buyer' : 'Demo Seller'}
    </Button>
  )
}

const formatMoney = (n: number) => money(n)

/* ---------- Desktop sidebar ---------- */

function SideLink({ item, active, count }: { item: NavItem; active: boolean; count: number }) {
  const Icon = item.icon
  return (
    <Link
      to={item.to}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'group relative flex min-h-[44px] items-center gap-3 rounded-ctl px-3.5 text-[14.5px] font-semibold outline-none transition-[background-color,color] duration-200',
        'focus-visible:ring-2 focus-visible:ring-[#9DB2FF] focus-visible:ring-offset-2 focus-visible:ring-offset-navy',
        active ? 'text-white' : 'text-[#C5D0E6] hover:bg-white/[0.07] hover:text-white',
      )}
    >
      {active && <NavPill layoutId="side-pill" />}
      <Icon
        className={cx('relative h-5 w-5 shrink-0 transition-[color,transform] duration-200', active ? 'text-white' : 'text-[#8FA3C8] group-hover:scale-105 group-hover:text-white')}
        strokeWidth={1.9}
        aria-hidden
      />
      <span className="relative truncate">{item.label}</span>
      {count > 0 && (
        <span
          className={cx(
            'tnum relative ml-auto flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold transition-colors duration-200',
            active ? 'bg-white text-[#3454CB]' : item.badge === 'approvals' ? 'bg-[#F2C879] text-navy' : 'bg-white/15 text-white',
          )}
        >
          {count}
        </span>
      )}
    </Link>
  )
}

function WalletCard() {
  const { wallet } = useStore()
  const total = Math.max(1, wallet.balance)
  const reservedPct = Math.min(100, (wallet.reserved / total) * 100)
  return (
    <div className="rounded-ctl bg-black/[0.2] p-4 shadow-[inset_2px_3px_8px_rgba(8,14,28,0.45),inset_-1px_-1px_3px_rgba(255,255,255,0.05)] ring-1 ring-white/[0.05]">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A9B8D6]">Demo wallet</span>
        <span className="rounded-full border border-[#F2C879]/30 bg-[#F2C879]/10 px-2 py-0.5 text-[10px] font-bold tracking-[0.1em] text-[#F2C879]">DEMO</span>
      </div>
      <p className="mt-3 text-[11px] font-medium text-[#A9B8D6]">Available to spend</p>
      <p className="tnum font-display text-[26px] font-semibold leading-tight text-white">
        <AnimatedNumber value={wallet.available} format={formatMoney} />
      </p>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-black/30" role="img" aria-label={`${money(wallet.reserved)} reserved, ${money(wallet.available)} available`}>
        <motion.div className="h-full bg-[#F2C879]" initial={{ width: 0 }} animate={{ width: `${reservedPct}%` }} transition={{ duration: DUR.slow + 0.2, ease: EASE }} />
        <div className="h-full flex-1 bg-[#7F9BFF]/80" />
      </div>
      <dl className="mt-3 space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-1.5 text-[#B7C4DE]">
            <span className="h-2 w-2 rounded-full bg-[#F2C879]" aria-hidden />
            Reserved
          </dt>
          <dd className="tnum font-semibold text-white">{money(wallet.reserved)}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-1.5 text-[#B7C4DE]">
            <span className="h-2 w-2 rounded-full bg-[#7F9BFF]" aria-hidden />
            Total balance
          </dt>
          <dd className="tnum font-semibold text-white">{money(wallet.balance)}</dd>
        </div>
      </dl>
    </div>
  )
}

function Sidebar() {
  const { path } = useRouter()
  const { state } = useStore()
  const badges = useBadges()
  const groups = state.marketplace.mode === 'seller' ? ['Shop', 'Seller', 'Protection', 'Account'] as const : ['Shop', 'Protection', 'Account'] as const
  const nav = NAV.filter((item) => item.group !== 'Seller' || state.marketplace.mode === 'seller')

  return (
    <motion.aside
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: DUR.slow, ease: EASE }}
      className="fixed inset-y-0 left-0 z-30 hidden w-[292px] p-4 lg:block"
    >
      <div className="cg-sidebar flex h-full flex-col rounded-card p-5">
        <Link to="/" aria-label="CartGuard home" className="rounded-ctl px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-[#9DB2FF]">
          <Wordmark onDark />
        </Link>
        <p className="mt-3 whitespace-nowrap px-1 text-[13px] font-medium leading-[1.4] tracking-[0.015em] text-[#C7D1E4]">Shop smarter. Stay protected.</p>
        <div className="mb-4 mt-[18px] h-px bg-white/10" />

        <nav aria-label="Primary" className="neu-scroll -mr-2 flex-1 overflow-y-auto pr-2">
          <div className="rounded-[20px] bg-white/[0.035] p-2 ring-1 ring-white/[0.05]">
            {groups.map((g, gi) => (
              <Fragment key={g}>
                {gi > 0 && <div className="mx-3 my-2 h-px bg-white/[0.08]" />}
                <p className="px-3.5 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8FA1C4]">{g}</p>
                <div className="space-y-0.5">
                  {nav.filter((n) => n.group === g).map((item) => (
                    <SideLink key={item.to} item={item} active={isActivePath(path, item.to)} count={item.badge ? badges[item.badge] : 0} />
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
        </nav>

        <div className="mt-4">
          <WalletCard />
        </div>
      </div>
    </motion.aside>
  )
}

/* ---------- Mobile ---------- */

function MobileBar() {
  const badges = useBadges()
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-page/90 px-4 py-3 backdrop-blur-md lg:hidden">
      <Link to="/" aria-label="CartGuard home" className="neu-focus rounded-ctl">
        <Wordmark />
      </Link>
      <div className="flex items-center gap-3">
        <MarketplaceModeControl />
        <ThemeToggle />
        <DemoTag className="hidden min-[400px]:inline-flex" />
        <Link to="/cart" aria-label={`Cart, ${badges.cart} items`} className="neu-icon-btn relative">
          <ShoppingCart className="h-[18px] w-[18px]" aria-hidden />
          {badges.cart > 0 && (
            <span className="tnum absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-solid px-1 text-[11px] font-bold text-white">
              {badges.cart}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}

const BOTTOM: Array<{ to: string; label: string; icon: typeof ShoppingBag }> = [
  { to: '/', label: 'Home', icon: LayoutDashboard },
  { to: '/shop', label: 'Shop', icon: ShoppingBag },
  { to: '/cart', label: 'Cart', icon: ShoppingCart },
  { to: '/orders', label: 'Orders', icon: ShieldCheck },
]

function MobileNav() {
  const { path } = useRouter()
  const { state } = useStore()
  const badges = useBadges()
  const nav = NAV.filter((item) => item.group !== 'Seller' || state.marketplace.mode === 'seller')
  // The sheet is tied to the page it was opened on, so navigating closes it.
  const [openPath, setOpenPath] = useState<string | null>(null)
  const open = openPath === path
  const close = () => setOpenPath(null)

  const bottomPaths = BOTTOM.map((b) => b.to)
  const moreActive = !bottomPaths.some((p) => isActivePath(path, p))
  const activeKey = open ? 'more' : bottomPaths.find((p) => isActivePath(path, p)) ?? 'more'

  const tab = (active: boolean) =>
    cx(
      'relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] text-[11px] font-semibold outline-none transition-colors duration-200',
      'focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
      active ? 'text-white' : 'text-ink-3',
    )

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="sheet-overlay"
            className="fixed inset-0 z-40 bg-navy/45 backdrop-blur-[2px] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DUR.fast + 0.02 }}
            onMouseDown={close}
          >
            <motion.div
              role="dialog"
              aria-label="More pages"
              onMouseDown={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.99 }}
              transition={{ duration: DUR.base, ease: EASE }}
              className="neu-card absolute inset-x-3 bottom-[92px] max-h-[72dvh] overflow-y-auto p-4"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="eyebrow">All sections</p>
                <button type="button" onClick={close} aria-label="Close menu" className="neu-icon-btn !h-9 !w-9">
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {nav.map((item) => {
                  const active = isActivePath(path, item.to)
                  const count = item.badge ? badges[item.badge] : 0
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={close}
                      aria-current={active ? 'page' : undefined}
                      className={cx(
                        'relative flex min-h-[68px] flex-col items-start justify-center gap-1.5 rounded-ctl px-4 py-3 text-[14px] font-semibold outline-none transition-[box-shadow,transform] duration-200 focus-visible:ring-2 focus-visible:ring-accent',
                        active ? 'nav-pill text-white shadow-pill' : 'bg-surface text-ink shadow-raised-sm active:scale-[0.98] active:shadow-inset-sm',
                      )}
                    >
                      <item.icon className={cx('h-5 w-5', !active && 'text-accent')} strokeWidth={1.9} aria-hidden />
                      <span className="leading-tight">{item.label}</span>
                      {count > 0 && <span className={cx('tnum absolute right-3 top-3 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold', active ? 'bg-white text-[#3454CB]' : 'bg-accent-solid text-white')}>{count}</span>}
                    </Link>
                  )
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav aria-label="Mobile" className="fixed inset-x-3 bottom-3 z-50 lg:hidden">
        <div className="cg-mobile-nav flex items-stretch gap-1 rounded-[24px] bg-surface p-1.5">
          {BOTTOM.map((b) => {
            const active = activeKey === b.to
            const count = b.to === '/cart' ? badges.cart : 0
            return (
              <Link key={b.to} to={b.to} aria-current={isActivePath(path, b.to) ? 'page' : undefined} className={tab(active)}>
                {active && <NavPill layoutId="tab-pill" radius="rounded-[18px]" />}
                <b.icon className="relative h-5 w-5" strokeWidth={1.9} aria-hidden />
                <span className="relative">{b.label}</span>
                {count > 0 && <span className={cx('tnum absolute right-[18%] top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold', active ? 'bg-white text-[#3454CB]' : 'bg-accent-solid text-white')}>{count}</span>}
              </Link>
            )
          })}
          <button type="button" onClick={() => setOpenPath(open ? null : path)} aria-expanded={open} className={tab(activeKey === 'more')}>
            {activeKey === 'more' && <NavPill layoutId="tab-pill" radius="rounded-[18px]" />}
            <MoreHorizontal className="relative h-5 w-5" strokeWidth={1.9} aria-hidden />
            <span className="relative">More</span>
            {badges.approvals > 0 && !moreActive && <span className="absolute right-[26%] top-2 h-2.5 w-2.5 rounded-full bg-warning ring-2 ring-surface" aria-label="Pending approvals" />}
          </button>
        </div>
      </nav>
    </>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const { path } = useRouter()
  return (
    <div className="min-h-dvh bg-page">
      <Sidebar />
      <MobileBar />
      <main className="px-4 pb-32 pt-3 sm:px-6 lg:ml-[292px] lg:px-10 lg:pb-16 lg:pt-10">
        <div className="mx-auto w-full max-w-[1120px]">
          <header className="mb-5 hidden items-center justify-between lg:flex">
            <DemoTag />
            <div className="flex items-center gap-3">
              <MarketplaceModeControl />
              <ThemeToggle />
            </div>
          </header>
          <PageTransition routeKey={path}>{children}</PageTransition>
        </div>
      </main>
      <MobileNav />
    </div>
  )
}
