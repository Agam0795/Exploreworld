import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppSelector } from '@hooks/useAppDispatch'
import { Badge, StarRating } from '@components/ui/index'
import { Button } from '@components/ui/Button'

const STATUS_COLORS: Record<string, 'gold' | 'green' | 'red' | 'navy'> = {
  confirmed: 'green', pending: 'gold', cancelled: 'red', completed: 'navy',
}

export default function Dashboard() {
  const { user } = useAppSelector(s => s.auth)
  const { items: bookings } = useAppSelector(s => s.bookings)
  const { items: wishlistItems } = useAppSelector(s => s.wishlist)
  const { saved: savedItineraries } = useAppSelector(s => s.itinerary)

  const stats = useMemo(() => {
    const confirmed = bookings.filter(b => b.status === 'confirmed' || b.status === 'pending').length
    const spent = bookings.reduce((acc, b) => acc + b.totalPrice, 0)
    return { bookings: confirmed, wishlist: wishlistItems.length, itineraries: savedItineraries.length, spent }
  }, [bookings, wishlistItems, savedItineraries])

  const recent = bookings.slice(0, 5)

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="font-playfair text-3xl font-bold text-navy-900 dark:text-cream-200">
          Welcome back, {user?.name?.split(' ')[0] || 'Traveler'} 👋
        </h1>
        <p className="text-navy-500 mt-1">Here's an overview of your travel life.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Bookings', value: stats.bookings, icon: '🎫', color: 'from-blue-500/20 to-blue-600/10', link: '/dashboard/bookings' },
          { label: 'Wishlist', value: stats.wishlist, icon: '❤️', color: 'from-red-500/20 to-red-600/10', link: '/dashboard/wishlist' },
          { label: 'Itineraries', value: stats.itineraries, icon: '🗺', color: 'from-green-500/20 to-green-600/10', link: '/dashboard/itineraries' },
          { label: 'Total Spent', value: `₹${(stats.spent * 83).toLocaleString()}`, icon: '💰', color: 'from-gold-500/20 to-gold-600/10', link: '/dashboard/bookings' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Link to={s.link} className={`card p-5 bg-gradient-to-br ${s.color} flex items-center gap-4 hover:shadow-lg transition-all block`}>
              <span className="text-3xl">{s.icon}</span>
              <div>
                <p className="text-2xl font-bold text-navy-900 dark:text-cream-200">{s.value}</p>
                <p className="text-xs text-navy-500">{s.label}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent bookings + quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent bookings */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-playfair text-lg font-bold text-navy-900 dark:text-cream-200">Recent Bookings</h2>
            <Link to="/dashboard/bookings" className="text-gold-500 text-sm hover:text-gold-400 transition-colors">View all →</Link>
          </div>
          {recent.length === 0 ? (
            <div className="text-center py-10">
              <span className="text-5xl">🎫</span>
              <p className="text-navy-500 mt-3">No bookings yet. Start exploring!</p>
              <Link to="/destinations" className="mt-4 inline-block"><Button variant="primary" size="sm">Explore Now</Button></Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recent.map(b => (
                <div key={b._id} className="flex items-center justify-between p-3 bg-cream-50 dark:bg-navy-800 rounded-xl">
                  <div>
                    <p className="font-medium text-navy-800 dark:text-cream-200 text-sm">{b.details.itemName}</p>
                    <p className="text-xs text-navy-400">{b.bookingRef} · {new Date(b.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <Badge label={b.status} variant={STATUS_COLORS[b.status] || 'navy'} />
                    <p className="text-xs text-navy-500 mt-1">₹{(b.totalPrice * 83).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="card p-6 space-y-3">
          <h2 className="font-playfair text-lg font-bold text-navy-900 dark:text-cream-200 mb-2">Quick Actions</h2>
          {[
            { label: '✈️ Plan a Trip', href: '/itinerary' },
            { label: '🔍 Explore Destinations', href: '/destinations' },
            { label: '🏨 Find Hotels', href: '/hotels' },
            { label: '🎭 Book a Guide', href: '/guides' },
            { label: '💱 Currency Converter', href: '/currency' },
            { label: '🧳 Visa Checker', href: '/visa-checker' },
            { label: '📦 Packing Lists', href: '/packing-list' },
          ].map(a => (
            <Link key={a.href} to={a.href} className="flex items-center gap-3 p-3 rounded-xl hover:bg-cream-100 dark:hover:bg-navy-800 transition-colors group">
              <span className="text-lg">{a.label.split(' ')[0]}</span>
              <span className="text-sm text-navy-700 dark:text-navy-300 group-hover:text-gold-500 transition-colors">{a.label.split(' ').slice(1).join(' ')}</span>
              <span className="ml-auto text-navy-400 group-hover:text-gold-400 transition-colors">→</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Wishlist preview */}
      {wishlistItems.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-playfair text-lg font-bold text-navy-900 dark:text-cream-200">Saved to Wishlist</h2>
            <Link to="/dashboard/wishlist" className="text-gold-500 text-sm hover:text-gold-400 transition-colors">View all →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {wishlistItems.slice(0, 4).map(item => (
              <div key={item.id} className="card overflow-hidden card-hover">
                {item.item.coverImage && <img src={item.item.coverImage} alt={item.item.name} className="h-28 w-full object-cover" />}
                <div className="p-3">
                  <p className="text-sm font-medium text-navy-800 dark:text-cream-200 line-clamp-1">{item.item.name}</p>
                  <Badge label={item.type} variant="navy" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Travel tip of the day */}
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="card p-6 bg-gradient-to-r from-navy-900 to-navy-800 text-cream-100">
        <div className="flex items-start gap-4">
          <span className="text-4xl">💡</span>
          <div>
            <p className="text-gold-400 text-xs font-semibold uppercase tracking-widest mb-1">Tip of the Day</p>
            <p className="font-playfair text-lg font-bold mb-1">Book Early for Monsoon Season</p>
            <p className="text-navy-300 text-sm">Kerala's backwaters are stunning during monsoon (June–August). Book houseboat stays at least 3 months in advance for the best rates and availability.</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
