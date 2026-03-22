import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { cancelBooking } from '@store/slices/bookingsSlice'
import { Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import { Modal } from '@components/ui/Modal'

const STATUS_COLORS: Record<string, 'gold' | 'green' | 'red' | 'navy'> = {
  confirmed: 'green', pending: 'gold', cancelled: 'red', completed: 'navy',
}

const TYPE_ICONS: Record<string, string> = {
  hotel: '🏨', flight: '✈️', train: '🚂', bus: '🚌', guide: '🎭', package: '📦', cab: '🚕',
}

export default function MyBookings() {
  const dispatch = useAppDispatch()
  const { items: bookings } = useAppSelector(s => s.bookings)
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'pending' | 'cancelled' | 'completed'>('all')
  const [cancelId, setCancelId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter)

  const handleCancel = () => {
    if (cancelId) { dispatch(cancelBooking(cancelId)); setCancelId(null) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-3xl font-bold text-navy-900 dark:text-cream-200">My Bookings</h1>
          <p className="text-navy-500 mt-1">{bookings.length} total · {bookings.filter(b => b.status === 'confirmed').length} confirmed</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'confirmed', 'pending', 'completed', 'cancelled'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-all ${filter === f ? 'bg-gold-400 text-navy-950' : 'bg-cream-200 dark:bg-navy-800 text-navy-600 dark:text-navy-300 hover:bg-cream-300'}`}>{f}</button>
        ))}
      </div>

      {/* Bookings list */}
      {filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <span className="text-6xl">🎫</span>
          <h3 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mt-5 mb-2">No bookings found</h3>
          <p className="text-navy-500">Bookings in this category will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b, i) => (
            <motion.div key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card overflow-hidden">
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-cream-100 dark:bg-navy-800 flex items-center justify-center text-2xl shrink-0">
                      {TYPE_ICONS[b.type] || '📋'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-navy-900 dark:text-cream-200">{b.details.itemName}</h3>
                      <p className="text-xs text-navy-400 mt-0.5">{b.bookingRef} · {b.type.charAt(0).toUpperCase() + b.type.slice(1)}</p>
                      {b.details.checkIn && <p className="text-xs text-navy-500 mt-1">📅 Check-in: {new Date(b.details.checkIn).toLocaleDateString()} {b.details.checkOut ? `→ ${new Date(b.details.checkOut).toLocaleDateString()}` : ''}</p>}
                      {b.details.guests && <p className="text-xs text-navy-500">👥 {b.details.guests} guests</p>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge label={b.status} variant={STATUS_COLORS[b.status] || 'navy'} />
                    <p className="font-bold text-navy-900 dark:text-cream-200 mt-1.5">₹{(b.totalPrice * 83).toLocaleString()}</p>
                    <p className="text-xs text-navy-400">{b.details.checkIn && b.details.checkOut ? `${Math.ceil((new Date(b.details.checkOut).getTime() - new Date(b.details.checkIn).getTime()) / 86400000)} nights` : 'Total'}</p>
                  </div>
                </div>

                {/* Expand toggle */}
                <button onClick={() => setExpanded(expanded === b._id ? null : b._id)} className="mt-3 text-xs text-gold-500 hover:text-gold-400 transition-colors">
                  {expanded === b._id ? '▲ Less details' : '▼ More details'}
                </button>
              </div>

              <AnimatePresence>
                {expanded === b._id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="border-t border-cream-200 dark:border-navy-700 p-5 bg-cream-50 dark:bg-navy-800/50">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                        <div><p className="text-navy-400 text-xs">Booked on</p><p className="font-medium text-navy-700 dark:text-cream-300">{new Date(b.createdAt).toLocaleDateString()}</p></div>
                        <div><p className="text-navy-400 text-xs">Reference</p><p className="font-medium text-navy-700 dark:text-cream-300 font-mono">{b.bookingRef}</p></div>
                        <div><p className="text-navy-400 text-xs">Amount</p><p className="font-medium text-navy-700 dark:text-cream-300">₹{(b.totalPrice * 83).toLocaleString()}</p></div>
                        <div><p className="text-navy-400 text-xs">Type</p><p className="font-medium text-navy-700 dark:text-cream-300 capitalize">{b.type}</p></div>
                      </div>
                      {b.status !== 'cancelled' && b.status !== 'completed' && (
                        <Button variant="danger" size="sm" onClick={() => setCancelId(b._id)}>Cancel Booking</Button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}

      {/* Cancel confirm dialog */}
      <Modal isOpen={!!cancelId} onClose={() => setCancelId(null)} title="Cancel Booking" size="sm">
        <div className="p-4 text-center space-y-4">
          <span className="text-5xl">⚠️</span>
          <p className="text-navy-700 dark:text-navy-300">Are you sure you want to cancel this booking? This action cannot be undone.</p>
          <div className="flex gap-3 justify-center">
            <Button variant="secondary" onClick={() => setCancelId(null)}>Keep Booking</Button>
            <Button variant="danger" onClick={handleCancel}>Yes, Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
