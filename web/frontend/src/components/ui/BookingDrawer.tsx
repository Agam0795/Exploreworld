/**
 * BookingDrawer — slide-in panel for booking a generated itinerary.
 * Shows trip summary, date picker, total cost, confirm button.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { addBooking } from '@store/slices/bookingsSlice'
import type { Itinerary } from '@types/index'

interface BookingDrawerProps {
  itinerary: Itinerary
  open: boolean
  onClose: () => void
}

export default function BookingDrawer({ itinerary, open, onClose }: BookingDrawerProps) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isAuthenticated } = useAppSelector(s => s.auth)
  const [startDate, setStartDate] = useState(itinerary.startDate || new Date().toISOString().split('T')[0])
  const [travelers, setTravelers] = useState(itinerary.travelers || 2)
  const [booked, setBooked] = useState(false)

  const totalINR = Math.round((itinerary.totalCost || 0) * 83 * travelers / (itinerary.travelers || 2))

  const checkIn = startDate
  const checkOut = new Date(new Date(startDate).getTime() + (itinerary.duration || 5) * 86400000)
    .toISOString().split('T')[0]

  const handleBook = () => {
    if (!isAuthenticated) {
      navigate('/auth/login')
      return
    }
    dispatch(addBooking({
      type: 'itinerary',
      itemName: itinerary.title,
      startDate: checkIn,
      endDate: checkOut,
      guests: travelers,
      totalPrice: totalINR,
      currency: 'INR',
      details: {
        itemName: itinerary.title,
        checkIn,
        checkOut,
        guests: travelers,
      },
    }))
    setBooked(true)
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 350, damping: 35 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-cream-50 dark:bg-navy-900 shadow-2xl z-50 overflow-y-auto"
          >
            {/* Header */}
            <div className="bg-navy-950 px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-gold-400 text-xs font-semibold uppercase tracking-widest">Book Your Trip</p>
                <h2 className="font-playfair text-xl font-bold text-cream-100 mt-0.5 line-clamp-1">{itinerary.title}</h2>
              </div>
              <button onClick={onClose} className="text-navy-400 hover:text-cream-300 transition-colors p-1">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {!booked ? (
              <div className="p-6 space-y-6">
                {/* Trip summary chips */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { icon: '📍', val: itinerary.destination },
                    { icon: '📅', val: `${itinerary.duration} days` },
                    { icon: '🎯', val: itinerary.mood?.split(' ').pop() || itinerary.mood },
                    { icon: '💰', val: itinerary.budget },
                  ].map(c => (
                    <span key={c.val} className="inline-flex items-center gap-1.5 bg-cream-200 dark:bg-navy-800 text-navy-700 dark:text-cream-300 text-xs font-medium px-3 py-1.5 rounded-full">
                      {c.icon} {c.val}
                    </span>
                  ))}
                </div>

                {/* Date input */}
                <div className="space-y-2">
                  <label className="label">Start Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={startDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => setStartDate(e.target.value)}
                  />
                  {startDate && (
                    <p className="text-xs text-navy-400">
                      ✈️ Returns: <span className="font-medium text-navy-600 dark:text-navy-300">{checkOut}</span>
                    </p>
                  )}
                </div>

                {/* Travelers */}
                <div className="space-y-2">
                  <label className="label">Travelers</label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setTravelers(t => Math.max(1, t - 1))}
                      className="w-9 h-9 rounded-full bg-cream-200 dark:bg-navy-800 flex items-center justify-center text-lg font-bold hover:bg-cream-300 transition-colors"
                    >−</button>
                    <span className="font-bold text-xl text-navy-900 dark:text-cream-200 w-8 text-center">{travelers}</span>
                    <button
                      onClick={() => setTravelers(t => Math.min(12, t + 1))}
                      className="w-9 h-9 rounded-full bg-cream-200 dark:bg-navy-800 flex items-center justify-center text-lg font-bold hover:bg-cream-300 transition-colors"
                    >+</button>
                    <span className="text-sm text-navy-400">persons</span>
                  </div>
                </div>

                {/* Cost breakdown */}
                <div className="bg-cream-100 dark:bg-navy-800 rounded-2xl p-4 space-y-2">
                  <p className="font-semibold text-navy-900 dark:text-cream-200 text-sm mb-3">Cost Breakdown</p>
                  {[
                    { label: '🏨 Accommodation', val: itinerary.totalBudget?.accommodation },
                    { label: '🍽 Food', val: itinerary.totalBudget?.food },
                    { label: '🎯 Activities', val: itinerary.totalBudget?.activities },
                    { label: '🚗 Transport', val: itinerary.totalBudget?.transport },
                  ].map(r => (
                    <div key={r.label} className="flex justify-between text-sm">
                      <span className="text-navy-500">{r.label}</span>
                      <span className="text-navy-700 dark:text-cream-300 font-medium">
                        ₹{Math.round((r.val || 0) * 83 * travelers / (itinerary.travelers || 2)).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  <div className="border-t border-cream-200 dark:border-navy-700 pt-2 mt-2 flex justify-between">
                    <span className="font-bold text-navy-900 dark:text-cream-200">Total</span>
                    <span className="font-bold text-gold-500 text-lg">₹{totalINR.toLocaleString()}</span>
                  </div>
                </div>

                {/* Notes */}
                <p className="text-xs text-navy-400 leading-relaxed">
                  💡 Prices are indicative estimates. The final price will be confirmed after booking with our travel experts.
                </p>

                {/* Book button */}
                <button
                  onClick={handleBook}
                  className="w-full bg-gold-400 hover:bg-gold-300 active:scale-95 text-navy-950 font-bold py-4 rounded-xl text-base transition-all shadow-lg shadow-gold-400/20"
                >
                  {isAuthenticated ? '✈️ Confirm Booking' : '🔑 Login to Book'}
                </button>
              </div>
            ) : (
              /* Success state */
              <div className="p-8 text-center space-y-6">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="text-7xl mx-auto"
                >
                  🎉
                </motion.div>
                <div>
                  <h3 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200">Booking Confirmed!</h3>
                  <p className="text-navy-500 mt-2">Your itinerary has been booked. Check your dashboard for details.</p>
                </div>
                <div className="bg-cream-100 dark:bg-navy-800 rounded-xl p-4 text-left space-y-1 text-sm">
                  <div className="flex justify-between"><span className="text-navy-400">Trip</span><span className="font-medium text-navy-700 dark:text-cream-300">{itinerary.title}</span></div>
                  <div className="flex justify-between"><span className="text-navy-400">Dates</span><span className="font-medium text-navy-700 dark:text-cream-300">{checkIn} → {checkOut}</span></div>
                  <div className="flex justify-between"><span className="text-navy-400">Travelers</span><span className="font-medium text-navy-700 dark:text-cream-300">{travelers}</span></div>
                  <div className="flex justify-between"><span className="text-navy-400">Total</span><span className="font-bold text-gold-500">₹{totalINR.toLocaleString()}</span></div>
                </div>
                <button
                  onClick={() => { onClose(); navigate('/dashboard/bookings') }}
                  className="w-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-bold py-3 rounded-xl transition-all"
                >
                  View My Bookings →
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
