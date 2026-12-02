import { useEffect, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { Compass } from 'lucide-react'
import { RouterProvider, Link, matchPath, useRouter } from '@/lib/router'
import { AppStoreProvider } from '@/store/AppStore'
import { Shell } from '@/components/layout/Shell'
import { EmptyState } from '@/components/ui/primitives'
import Dashboard from '@/pages/Dashboard'
import SmartShop from '@/pages/SmartShop'
import ProductDetail from '@/pages/ProductDetail'
import Compare from '@/pages/Compare'
import Cart from '@/pages/Cart'
import ApprovalsList from '@/pages/ApprovalsList'
import ApprovalDetail from '@/pages/ApprovalDetail'
import Orders from '@/pages/Orders'
import Tracking from '@/pages/Tracking'
import Wallet from '@/pages/Wallet'
import Activity from '@/pages/Activity'
import Settings from '@/pages/Settings'
import SellerDashboard from '@/pages/SellerDashboard'
import SellerProductForm from '@/pages/SellerProductForm'

const TITLES: Array<[string, string]> = [
  ['/shop', 'Smart Shop'],
  ['/compare', 'Compare'],
  ['/cart', 'Cart'],
  ['/approvals', 'Approvals'],
  ['/orders', 'Protected Orders'],
  ['/tracking', 'Order Tracking'],
  ['/wallet', 'Wallet & Protection'],
  ['/activity', 'Activity History'],
  ['/settings', 'Settings'],
  ['/seller', 'Seller Dashboard'],
]

function Routes(): ReactNode {
  const { path } = useRouter()

  useEffect(() => {
    const hit = TITLES.find(([p]) => path === p || path.startsWith(`${p}/`))
    document.title = `${hit ? `${hit[1]} | ` : ''}CartGuard`
  }, [path])

  if (path === '/') return <Dashboard />
  if (path === '/shop') return <SmartShop />
  if (path === '/compare') return <Compare />
  if (path === '/cart') return <Cart />
  if (path === '/approvals') return <ApprovalsList />
  if (path === '/orders') return <Orders />
  if (path === '/tracking') return <Tracking />
  if (path === '/wallet') return <Wallet />
  if (path === '/activity') return <Activity />
  if (path === '/settings') return <Settings />
  if (path === '/seller') return <SellerDashboard />
  if (path === '/seller/products/new') return <SellerProductForm />

  const sellerProduct = matchPath('/seller/products/:id', path)
  if (sellerProduct) return <SellerProductForm listingId={sellerProduct.id} key={sellerProduct.id} />
  const product = matchPath('/shop/:id', path)
  if (product) return <ProductDetail key={product.id} id={product.id} />
  const approval = matchPath('/approvals/:id', path)
  if (approval) return <ApprovalDetail key={approval.id} id={approval.id} />
  const tracking = matchPath('/tracking/:id', path)
  if (tracking) return <Tracking key={tracking.id} id={tracking.id} />

  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      body="That page does not exist in CartGuard."
      action={
        <Link to="/" className="neu-btn neu-btn-primary">
          Back to dashboard
        </Link>
      }
    />
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <AppStoreProvider>
          <Shell>
            <Routes />
          </Shell>
        </AppStoreProvider>
      </RouterProvider>
    </MotionConfig>
  )
}
