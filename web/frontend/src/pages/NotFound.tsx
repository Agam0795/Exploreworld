import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@components/ui/Button'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950 flex items-center justify-center p-6">
      <div className="text-center max-w-xl">
        <motion.div initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }} className="text-[120px] leading-none mb-4 select-none">
          🗺
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">Lost in the Map</p>
          <h1 className="font-playfair text-6xl font-bold text-navy-900 dark:text-cream-200 mb-3">404</h1>
          <h2 className="font-playfair text-2xl font-semibold text-navy-700 dark:text-navy-300 mb-4">Page Not Found</h2>
          <p className="text-navy-500 mb-8">
            It seems you've wandered off the beaten path. The page you're looking for doesn't exist — but there are plenty of amazing destinations waiting for you!
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/"><Button variant="primary" size="lg">🏠 Back to Home</Button></Link>
            <Link to="/destinations"><Button variant="secondary" size="lg">🌍 Explore Destinations</Button></Link>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-4 text-center">
            {[
              { href: '/itinerary', icon: '✈️', label: 'Plan a Trip' },
              { href: '/hotels', icon: '🏨', label: 'Find Hotels' },
              { href: '/packages', icon: '📦', label: 'View Packages' },
            ].map(l => (
              <Link key={l.href} to={l.href} className="p-4 rounded-2xl bg-cream-100 dark:bg-navy-800 hover:bg-gold-50 dark:hover:bg-gold-400/10 transition-colors group">
                <span className="text-2xl group-hover:scale-110 transition-transform inline-block">{l.icon}</span>
                <p className="text-sm text-navy-600 dark:text-navy-400 mt-1 group-hover:text-gold-500 transition-colors">{l.label}</p>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
