/**
 * SelectionCheckout — full checkout page for à-la-carte selected items.
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { removeItem, setQuantity, clearSelection, selectTotal } from '@store/slices/selectionSlice'
import { addBooking } from '@store/slices/bookingsSlice'

const TYPE_LABELS: Record<string, string> = {
  monument: '🏛 Monument',
  hotel: '🏨 Hotel',
  transport: '🚗 Transport',
  guide: '🧭 Guide',
  destination: '🗺 Destination',
}

const UNIT_LABELS: Record<string, string> = {
  entry: 'tickets',
  night: 'nights',
  trip: 'trips',
  day: 'days',
  visit: 'visits',
}

export default function SelectionCheckout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const items = useAppSelector(s => s.selection.items)
  const { isAuthenticated } = useAppSelector(s => s.auth)
  const total = selectTotal(items)
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0])
  const [booked, setBooked] = useState(false)
  const [notes, setNotes] = useState('')

  if (items.length === 0 && !booked) {
    return (
      <div className="min-h-screen bg-cream-50 dark:bg-navy-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <span className="text-7xl">🛒</span>
          <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200">No items selected</h2>
          <p className="text-navy-400">Go browse monuments, hotels, guides or transport and tick the ones you want.</p>
          <button onClick={() => navigate('/destinations')} className="btn-primary inline-block mt-2">Browse Destinations →</button>
        </div>
      </div>
    )
  }

  const handleBook = () => {
    if (!isAuthenticated) { navigate('/auth/login'); return }
    // Create one booking per item type grouping
    items.forEach(item => {
      dispatch(addBooking({
        type: item.type,
        itemName: item.name,
        startDate,
        guests: item.quantity,
        totalPrice: item.price * item.quantity,
        currency: 'INR',
        image: item.image,
        details: { itemName: item.name, itemImage: item.image, guests: item.quantity },
      }))
    })
    dispatch(clearSelection())
    setBooked(true)
  }

  if (booked) {
    return (
      <div className="min-h-screen bg-cream-50 dark:bg-navy-950 flex items-center justify-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center space-y-5 max-w-md mx-auto p-8">
          <motion.span className="text-8xl block" initial={{ y: -20 }} animate={{ y: 0 }} transition={{ delay: 0.1 }}>🎉</motion.span>
          <h2 className="font-playfair text-3xl font-bold text-navy-900 dark:text-cream-200">All Booked!</h2>
          <p className="text-navy-400">Your {items.length > 0 ? items.length : ''} selections have been confirmed. Our team will be in touch shortly.</p>
          <div className="flex flex-col gap-3 mt-6">
            <button onClick={() => navigate('/dashboard/bookings')} className="btn-primary">View My Bookings →</button>
            <button onClick={() => navigate('/')} className="btn-outline">Back to Home</button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      {/* Hero */}
      <div className="bg-navy-950 py-14 text-center">
        <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-2">Your Custom Selection</p>
        <h1 className="font-playfair text-4xl font-bold text-cream-100">Book Your Choices</h1>
        <p className="text-navy-400 mt-2">{items.length} item{items.length !== 1 ? 's' : ''} selected</p>
      </div>

      <div className="container-custom py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items list */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mb-4">Selected Items</h2>
            <AnimatePresence>
              {items.map(item => (
                <motion.div
                  key={`${item.type}-${item.id}`}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  className="card p-4 flex gap-4 items-center"
                >
                  {/* Image */}
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-20 h-16 object-cover rounded-xl shrink-0" />
                  ) : (
                    <div className="w-20 h-16 rounded-xl bg-cream-200 dark:bg-navy-800 flex items-center justify-center text-3xl shrink-0">
                      {TYPE_LABELS[item.type]?.split(' ')[0]}
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-gold-500 bg-gold-400/10 px-2 py-0.5 rounded-full">
                        {TYPE_LABELS[item.type]}
                      </span>
                    </div>
                    <p className="font-semibold text-navy-900 dark:text-cream-200 text-sm truncate">{item.name}</p>
                    {item.location && <p className="text-navy-400 text-xs mt-0.5">📍 {item.location}</p>}
                    <p className="text-gold-500 font-bold text-sm mt-1">
                      ₹{item.price.toLocaleString()} / {UNIT_LABELS[item.unit] || item.unit}
                    </p>
                  </div>

                  {/* Quantity stepper */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => dispatch(setQuantity({ id: item.id, type: item.type, quantity: item.quantity - 1 }))}
                      className="w-8 h-8 rounded-lg bg-cream-200 dark:bg-navy-800 flex items-center justify-center font-bold hover:bg-cream-300 transition-colors"
                    >−</button>
                    <span className="font-bold text-navy-900 dark:text-cream-200 w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => dispatch(setQuantity({ id: item.id, type: item.type, quantity: item.quantity + 1 }))}
                      className="w-8 h-8 rounded-lg bg-cream-200 dark:bg-navy-800 flex items-center justify-center font-bold hover:bg-cream-300 transition-colors"
                    >+</button>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right shrink-0 min-w-[70px]">
                    <p className="font-bold text-navy-900 dark:text-cream-200">₹{(item.price * item.quantity).toLocaleString()}</p>
                    <button
                      onClick={() => dispatch(removeItem({ id: item.id, type: item.type }))}
                      className="text-red-400 hover:text-red-500 text-xs mt-1 transition-colors"
                    >Remove</button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Add more link */}
            <button onClick={() => navigate(-1)} className="text-gold-500 hover:text-gold-400 text-sm font-medium transition-colors">
              ← Continue selecting items
            </button>
          </div>

          {/* Booking summary sidebar */}
          <div className="space-y-4">
            <div className="card p-5 space-y-4 sticky top-24">
              <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 text-lg">Booking Summary</h3>

              {/* Travel date */}
              <div>
                <label className="label">Travel Start Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={startDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setStartDate(e.target.value)}
                />
              </div>

              {/* Special requests */}
              <div>
                <label className="label">Special Requests (optional)</label>
                <textarea
                  className="input-field resize-none"
                  rows={3}
                  placeholder="Dietary needs, accessibility, language preference..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>

              {/* Price breakdown */}
              <div className="bg-cream-100 dark:bg-navy-800 rounded-xl p-4 space-y-2">
                {items.map(item => (
                  <div key={`${item.type}-${item.id}`} className="flex justify-between text-sm">
                    <span className="text-navy-500 truncate max-w-[60%]">{item.name} ×{item.quantity}</span>
                    <span className="font-medium text-navy-700 dark:text-cream-300">₹{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
                <div className="border-t border-cream-200 dark:border-navy-700 pt-2 mt-1 flex justify-between font-bold">
                  <span className="text-navy-900 dark:text-cream-200">Total</span>
                  <span className="text-gold-500 text-lg">₹{total.toLocaleString()}</span>
                </div>
              </div>

              <p className="text-[11px] text-navy-400 leading-relaxed">
                Prices shown are estimates. Final confirmation and payment will be arranged by our travel experts within 24 hours.
              </p>

              <button
                onClick={handleBook}
                className="w-full bg-gold-400 hover:bg-gold-300 active:scale-95 text-navy-950 font-bold py-4 rounded-xl text-base transition-all shadow-lg shadow-gold-400/20"
              >
                {isAuthenticated ? '✈️ Confirm Booking' : '🔑 Login to Book'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
