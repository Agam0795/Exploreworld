import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import { useAppSelector } from '@hooks/useAppDispatch'
import { Spinner } from '@components/ui/index'
import { AnimatePresence, motion } from 'framer-motion'
import SelectionBar from '@components/ui/SelectionBar'

// Floating SOS button
function SOSButton() {
  return (
    <a
      href="tel:911"
      className="fixed bottom-24 right-4 z-40 w-12 h-12 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 font-bold text-xs"
      title="Emergency SOS"
    >
      SOS
    </a>
  )
}

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-cream-50 dark:bg-navy-950">
      <Navbar />
      <main className="flex-1 pt-16 md:pt-20">
        <AnimatePresence mode="wait">
          <motion.div key="main-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <SelectionBar />
      <SOSButton />
    </div>
  )
}

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1503220317375-aaad61436b1b?w=1920&q=80')] bg-cover bg-center">
        <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" />
      </div>
      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-gold flex items-center justify-center shadow-gold mx-auto mb-4">
            <span className="text-navy-950 font-bold text-3xl font-playfair">E</span>
          </div>
          <h1 className="font-playfair text-3xl font-bold text-cream-100">ExploreWorld</h1>
          <p className="text-navy-400 text-sm mt-1">Your journey begins here</p>
        </div>
        <Outlet />
      </div>
    </div>
  )
}

export function DashboardLayout() {
  const { user } = useAppSelector(s => s.auth)
  const sidebarLinks = [
    { to: '/dashboard', label: 'Overview', icon: '🗺' },
    { to: '/dashboard/bookings', label: 'My Bookings', icon: '📋' },
    { to: '/dashboard/wishlist', label: 'Wishlist', icon: '❤️' },
    { to: '/dashboard/itineraries', label: 'Itineraries', icon: '📅' },
    { to: '/dashboard/journal', label: 'Travel Journal', icon: '📓' },
    { to: '/dashboard/reviews', label: 'My Reviews', icon: '⭐' },
    { to: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
  ]

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      <Navbar />
      <div className="container-custom pt-24 pb-12 flex gap-8">
        {/* Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0">
          <div className="card p-4 sticky top-24">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-cream-300 dark:border-navy-700">
              <div className="w-10 h-10 rounded-xl bg-gradient-gold flex items-center justify-center font-bold text-navy-950">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <p className="font-semibold text-navy-900 dark:text-cream-200 text-sm">{user?.name || 'Traveler'}</p>
                <p className="text-xs text-navy-400 truncate max-w-[120px]">{user?.email}</p>
              </div>
            </div>
            <nav className="space-y-1">
              {sidebarLinks.map(link => (
                <a key={link.to} href={link.to} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-navy-600 dark:text-navy-400 hover:bg-cream-100 dark:hover:bg-navy-700 hover:text-gold-500 transition-all">
                  <span>{link.icon}</span>
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </aside>
        {/* Main */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
