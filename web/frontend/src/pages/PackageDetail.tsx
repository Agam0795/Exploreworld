import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { packages, exchangeRates } from '@data/packages'
import { StarRating, Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import { Modal } from '@components/ui/Modal'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { addBooking } from '@store/slices/bookingsSlice'

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹', USD: '$', EUR: '€', GBP: '£', JPY: '¥',
  AUD: 'A$', CAD: 'C$', THB: '฿', SGD: 'S$', AED: 'د.إ',
  CHF: 'Fr', MYR: 'RM', IDR: 'Rp', MAD: 'MAD', KES: 'KES',
}

function formatPrice(priceINR: number, currency: string): string {
  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' '
  if (currency === 'INR') return `${symbol}${priceINR.toLocaleString()}`
  const rate = exchangeRates[currency]
  if (!rate) return `₹${priceINR.toLocaleString()}`
  const converted = priceINR / exchangeRates['INR'] * rate
  return `${symbol}${converted.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
}

function parseDuration(duration: string) {
  const m = duration.match(/(\d+)\s*Days?\s*\/?\s*(\d+)?\s*Nights?/i)
  return { days: m ? Number(m[1]) : 1, nights: m && m[2] ? Number(m[2]) : 0 }
}

export default function PackageDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const currency = useAppSelector(s => s.ui.currency)
  const [tab, setTab] = useState<'overview' | 'itinerary' | 'inclusions'>('overview')
  const [showBooking, setShowBooking] = useState(false)
  const [travelers, setTravelers] = useState(2)
  const [booked, setBooked] = useState(false)

  const P = packages.find(p => p._id === id)
  if (!P) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <span className="text-6xl">📦</span>
        <h2 className="font-playfair text-2xl font-bold mt-4 text-navy-900 dark:text-cream-200">Package not found</h2>
        <Button variant="primary" className="mt-6" onClick={() => navigate('/packages')}>Back to Packages</Button>
      </div>
    </div>
  )

  const dur = parseDuration(P.duration)
  const discount = P.oldPrice ? Math.round((1 - P.price / P.oldPrice) * 100) : null

  const handleBook = () => {
    dispatch(addBooking({
      type: 'package',
      itemId: P._id,
      itemName: P.title,
      image: P.coverImage,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + dur.days * 86400000).toISOString().split('T')[0],
      guests: travelers,
      totalPrice: P.price * travelers,
      currency: currency,
      status: 'confirmed',
      details: { days: dur.days, nights: dur.nights },
    }))
    setBooked(true)
  }

  return (
    <div className="bg-cream-50 dark:bg-navy-950 min-h-screen">
      <div className="relative h-[55vh] overflow-hidden">
        <img src={P.coverImage} alt={P.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent" />
        <div className="absolute bottom-10 container-custom left-0 right-0">
          <div className="flex items-center gap-2 mb-2">
            {P.tag && <Badge label={P.tag} variant="gold" />}
            <Badge label={`${dur.days}D / ${dur.nights}N`} variant="navy" />
            {P.tag === 'Bestseller' && <Badge label="⭐ Bestseller" variant="gold" />}
          </div>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-cream-50 mb-2">{P.title}</h1>
          <div className="flex items-center gap-3"><StarRating rating={P.rating} size="md" showCount count={P.reviewCount} /></div>
        </div>
      </div>

      <div className="container-custom py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="flex gap-1 mb-6 bg-cream-200 dark:bg-navy-800 rounded-2xl p-1">
              {(['overview', 'itinerary', 'inclusions'] as const).map(t => (
                <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all capitalize ${tab === t ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-cream-200 shadow-sm' : 'text-navy-500'}`}>{t}</button>
              ))}
            </div>

            {tab === 'overview' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="card p-6"><p className="text-navy-600 dark:text-navy-300 leading-relaxed">{P.destination}, {P.country} — {P.duration}</p></div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[{ icon: '📍', label: 'Destination', val: P.destination }, { icon: '🌍', label: 'Country', val: P.country }, { icon: '👥', label: 'Group Size', val: `Up to ${P.maxGroupSize || 12}`}, { icon: '✈️', label: 'Departure', val: P.departureCity }].map(s => (
                    <div key={s.label} className="card p-4 text-center"><span className="text-2xl">{s.icon}</span><p className="text-navy-400 text-xs mt-1">{s.label}</p><p className="font-semibold text-navy-900 dark:text-cream-200 text-sm mt-0.5">{s.val}</p></div>
                  ))}
                </div>
                <div className="card p-6">
                  <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-3">What's Included</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {P.includes.map(h => <div key={h} className="flex items-center gap-2 text-sm text-navy-600 dark:text-navy-300"><span className="text-gold-400">✦</span>{h}</div>)}
                  </div>
                </div>
              </motion.div>
            )}

            {tab === 'itinerary' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <p className="text-navy-400">Detailed itinerary available after booking</p>
              </motion.div>
            )}

            {tab === 'inclusions' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card p-5">
                  <h3 className="font-semibold text-green-600 dark:text-green-400 mb-3">✓ Included</h3>
                  <div className="space-y-2">{P.includes.map(i => <p key={i} className="text-sm text-navy-600 dark:text-navy-300 flex gap-2"><span className="text-green-500">✓</span>{i}</p>)}</div>
                </div>
                <div className="card p-5">
                  <h3 className="font-semibold text-red-600 dark:text-red-400 mb-3">✗ Excluded</h3>
                  <p className="text-navy-400 text-sm">No specific exclusions listed</p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Pricing sidebar */}
          <div>
            <div className="card p-6 sticky top-24 space-y-4">
              <div>
                {P.oldPrice && <p className="text-navy-400 text-sm line-through">{formatPrice(P.oldPrice, currency)}/person</p>}
                <span className="text-3xl font-bold text-gold-500">{formatPrice(P.price, currency)}</span>
                <span className="text-navy-400 text-sm"> / person</span>
              </div>
              {discount && <Badge label={`Save ${discount}%`} variant="red" />}
              <div>
                <label className="label text-xs">Number of Travelers</label>
                <select className="select-field" value={travelers} onChange={e => setTravelers(Number(e.target.value))}>
                  {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} traveler{n > 1 ? 's' : ''}</option>)}
                </select>
              </div>
              <div className="bg-cream-100 dark:bg-navy-800 rounded-xl p-3 text-sm">
                <div className="flex justify-between font-bold text-navy-900 dark:text-cream-200">
                  <span>Total ({travelers} person{travelers > 1 ? 's' : ''})</span>
                  <span>{formatPrice(P.price * travelers, currency)}</span>
                </div>
              </div>
              <Button variant="primary" fullWidth onClick={() => { setShowBooking(true); setBooked(false) }}>Book This Package</Button>
              <p className="text-center text-xs text-navy-400">Free cancellation up to 7 days before departure</p>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={showBooking} onClose={() => setShowBooking(false)} title={booked ? '✅ Package Booked!' : 'Confirm Package Booking'}>
        {booked ? (
          <div className="text-center py-4 space-y-4">
            <span className="text-6xl">🌍</span>
            <p className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200">Adventure awaits!</p>
            <Button variant="primary" fullWidth onClick={() => { setShowBooking(false); navigate('/dashboard/bookings') }}>View Bookings</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-cream-50 dark:bg-navy-800 rounded-xl p-4 text-sm">
              <div className="flex justify-between font-bold text-navy-900 dark:text-cream-200">
                <span>{P.title}</span>
                <span>{formatPrice(P.price * travelers, currency)}</span>
              </div>
              <p className="text-navy-400">{dur.days}D / {dur.nights}N · {travelers} traveler{travelers > 1 ? 's' : ''}</p>
            </div>
            <p className="text-xs text-navy-400 text-center">💳 Demo payment — no real charge</p>
            <div className="space-y-3 border border-cream-300 dark:border-navy-700 rounded-xl p-4">
              <input className="input-field text-sm" placeholder="Card number" />
              <div className="flex gap-3"><input className="input-field text-sm flex-1" placeholder="MM/YY" /><input className="input-field text-sm flex-1" placeholder="CVV" /></div>
            </div>
            <Button variant="primary" fullWidth onClick={handleBook}>Confirm Booking</Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
