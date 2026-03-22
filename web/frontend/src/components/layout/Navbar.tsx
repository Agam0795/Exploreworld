import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { toggleTheme, setLanguage, setCurrency, setMobileMenuOpen } from '@store/slices/uiSlice'
import { logout } from '@store/slices/authSlice'
import { Avatar, Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'

const navLinks = [
  { to: '/destinations', label: 'Destinations' },
  { to: '/monuments', label: 'Monuments' },
  { to: '/hotels', label: 'Hotels' },
  { to: '/transport', label: 'Transport' },
  { to: '/guides', label: 'Guides' },
  { to: '/packages', label: 'Packages' },
  { to: '/itinerary', label: 'AI Planner' },
]

const languages = [{ code: 'en', label: 'EN', flag: '🇺🇸' }, { code: 'hi', label: 'HI', flag: '🇮🇳' }, { code: 'fr', label: 'FR', flag: '🇫🇷' }, { code: 'es', label: 'ES', flag: '🇪🇸' }]
const currencies = ['USD', 'INR', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'AED']

export default function Navbar() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { theme, language, currency, mobileMenuOpen, notifications } = useAppSelector(s => s.ui)
  const { user, isAuthenticated } = useAppSelector(s => s.auth)
  const wishlistCount = useAppSelector(s => s.wishlist.items.length)
  const unreadCount = notifications.filter(n => !n.read).length

  const [scrolled, setScrolled] = useState(false)
  const [showLang, setShowLang] = useState(false)
  const [showCurrency, setShowCurrency] = useState(false)
  const [showUser, setShowUser] = useState(false)
  const [showNotif, setShowNotif] = useState(false)

  const langRef = useRef<HTMLDivElement>(null)
  const currRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setShowLang(false)
      if (currRef.current && !currRef.current.contains(e.target as Node)) setShowCurrency(false)
      if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUser(false)
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotif(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    dispatch(logout())
    setShowUser(false)
    navigate('/')
  }

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-navy-950/95 backdrop-blur-md shadow-lg' : 'bg-transparent'}`}>
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-gold flex items-center justify-center shadow-gold">
              <span className="text-navy-950 font-bold text-lg font-playfair">E</span>
            </div>
            <div>
              <span className="font-playfair text-xl font-bold text-cream-100 group-hover:text-gold-400 transition-colors">Explore</span>
              <span className="font-playfair text-xl font-bold text-gold-400">World</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `nav-link text-sm px-3 py-2 rounded-lg transition-all ${isActive ? 'text-gold-400 bg-gold-400/10' : ''}`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink to="/community" className={({ isActive }) => `nav-link text-sm px-3 py-2 rounded-lg transition-all ${isActive ? 'text-gold-400' : ''}`}>
              Community
            </NavLink>
          </nav>

          {/* Right section */}
          <div className="flex items-center gap-2">
            {/* Dark mode toggle */}
            <button
              onClick={() => dispatch(toggleTheme())}
              className="p-2 rounded-lg text-cream-300 hover:text-gold-400 hover:bg-white/10 transition-all"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              )}
            </button>

            {/* Language */}
            <div className="relative" ref={langRef}>
              <button onClick={() => { setShowLang(v => !v); setShowCurrency(false); setShowUser(false) }} className="p-2 rounded-lg text-cream-300 hover:text-gold-400 hover:bg-white/10 transition-all text-xs font-semibold">
                {languages.find(l => l.code === language)?.flag} {language.toUpperCase()}
              </button>
              <AnimatePresence>
                {showLang && (
                  <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="absolute right-0 top-full mt-2 bg-navy-900 border border-navy-700 rounded-xl shadow-xl py-1 min-w-[100px] z-50">
                    {languages.map(l => (
                      <button key={l.code} onClick={() => { dispatch(setLanguage(l.code)); setShowLang(false) }} className={`w-full px-4 py-2 text-left text-sm hover:bg-navy-700 transition-colors flex items-center gap-2 ${language === l.code ? 'text-gold-400' : 'text-cream-300'}`}>
                        {l.flag} {l.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Currency */}
            <div className="relative hidden md:block" ref={currRef}>
              <button onClick={() => { setShowCurrency(v => !v); setShowLang(false); setShowUser(false) }} className="p-2 rounded-lg text-cream-300 hover:text-gold-400 hover:bg-white/10 transition-all text-xs font-semibold">
                {currency}
              </button>
              <AnimatePresence>
                {showCurrency && (
                  <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="absolute right-0 top-full mt-2 bg-navy-900 border border-navy-700 rounded-xl shadow-xl py-1 min-w-[90px] z-50 max-h-60 overflow-y-auto">
                    {currencies.map(c => (
                      <button key={c} onClick={() => { dispatch(setCurrency(c)); setShowCurrency(false) }} className={`w-full px-4 py-2 text-left text-sm hover:bg-navy-700 transition-colors ${currency === c ? 'text-gold-400' : 'text-cream-300'}`}>{c}</button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-2 rounded-lg text-cream-300 hover:text-gold-400 hover:bg-white/10 transition-all">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              {wishlistCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-gold-400 text-navy-950 text-xs rounded-full flex items-center justify-center font-bold">{wishlistCount}</span>}
            </Link>

            {/* Notifications */}
            {isAuthenticated && (
              <div className="relative" ref={notifRef}>
                <button onClick={() => setShowNotif(v => !v)} className="relative p-2 rounded-lg text-cream-300 hover:text-gold-400 hover:bg-white/10 transition-all">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                  {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{unreadCount}</span>}
                </button>
                <AnimatePresence>
                  {showNotif && (
                    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="absolute right-0 top-full mt-2 w-80 bg-navy-900 border border-navy-700 rounded-xl shadow-xl z-50">
                      <div className="p-4 border-b border-navy-700 flex items-center justify-between">
                        <h3 className="font-semibold text-cream-200 text-sm">Notifications</h3>
                        {unreadCount > 0 && <Badge label={`${unreadCount} new`} variant="gold" />}
                      </div>
                      <div className="max-h-64 overflow-y-auto py-1">
                        {notifications.length === 0 ? (
                          <p className="text-center text-navy-400 py-6 text-sm">No notifications</p>
                        ) : notifications.map(n => (
                          <div key={n._id} className={`px-4 py-3 border-b border-navy-800 last:border-0 ${!n.read ? 'bg-navy-800/50' : ''}`}>
                            <p className="text-sm font-semibold text-cream-200">{n.title}</p>
                            <p className="text-xs text-navy-400 mt-0.5">{n.message}</p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Auth */}
            {isAuthenticated ? (
              <div className="relative" ref={userRef}>
                <button onClick={() => setShowUser(v => !v)} className="flex items-center gap-2 p-1 rounded-xl hover:bg-white/10 transition-all">
                  <Avatar src={user?.avatar} name={user?.name} size="sm" />
                </button>
                <AnimatePresence>
                  {showUser && (
                    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="absolute right-0 top-full mt-2 w-56 bg-navy-900 border border-navy-700 rounded-xl shadow-xl py-1 z-50">
                      <div className="px-4 py-3 border-b border-navy-700">
                        <p className="font-semibold text-cream-200 text-sm">{user?.name}</p>
                        <p className="text-xs text-navy-400 truncate">{user?.email}</p>
                      </div>
                      {[{ to: '/dashboard', label: '🗺 Dashboard' }, { to: '/dashboard/bookings', label: '📋 My Bookings' }, { to: '/dashboard/wishlist', label: '❤️ Wishlist' }, { to: '/dashboard/journal', label: '📓 Travel Journal' }, { to: '/dashboard/settings', label: '⚙️ Settings' }].map(item => (
                        <Link key={item.to} to={item.to} onClick={() => setShowUser(false)} className="block px-4 py-2.5 text-sm text-cream-300 hover:bg-navy-700 hover:text-gold-400 transition-colors">{item.label}</Link>
                      ))}
                      <div className="border-t border-navy-700 mt-1 pt-1">
                        <button onClick={handleLogout} className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-navy-700 transition-colors">🚪 Sign Out</button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/auth/login"><Button variant="ghost" size="sm">Sign In</Button></Link>
                <Link to="/auth/register"><Button variant="primary" size="sm">Join Free</Button></Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button onClick={() => dispatch(setMobileMenuOpen(!mobileMenuOpen))} className="lg:hidden p-2 rounded-lg text-cream-300 hover:text-gold-400 hover:bg-white/10 transition-all">
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-navy-950/98 backdrop-blur-md border-t border-navy-800 overflow-hidden"
          >
            <div className="container-custom py-4 space-y-1">
              {navLinks.map(link => (
                <NavLink key={link.to} to={link.to} onClick={() => dispatch(setMobileMenuOpen(false))} className={({ isActive }) => `block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-gold-400/10 text-gold-400' : 'text-cream-300 hover:bg-navy-800'}`}>
                  {link.label}
                </NavLink>
              ))}
              <NavLink to="/community" onClick={() => dispatch(setMobileMenuOpen(false))} className={({ isActive }) => `block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-gold-400/10 text-gold-400' : 'text-cream-300 hover:bg-navy-800'}`}>
                Community
              </NavLink>
              {!isAuthenticated && (
                <div className="flex gap-2 pt-2">
                  <Link to="/auth/login" className="flex-1" onClick={() => dispatch(setMobileMenuOpen(false))}>
                    <Button variant="secondary" size="sm" fullWidth>Sign In</Button>
                  </Link>
                  <Link to="/auth/register" className="flex-1" onClick={() => dispatch(setMobileMenuOpen(false))}>
                    <Button variant="primary" size="sm" fullWidth>Join Free</Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
