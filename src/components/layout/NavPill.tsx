import { motion } from 'framer-motion'

/**
 * Sliding active indicator shared by the desktop sidebar and the mobile bar.
 * Rendering it inside the active item with the same layoutId makes it glide
 * between items instead of re-appearing.
 */
export function NavPill({ layoutId, radius = 'rounded-ctl' }: { layoutId: string; radius?: string }) {
  return (
    <motion.span
      layoutId={layoutId}
      aria-hidden
      className={`nav-pill absolute inset-0 shadow-pill ${radius}`}
      transition={{ type: 'spring', stiffness: 420, damping: 38, mass: 0.9 }}
    />
  )
}
