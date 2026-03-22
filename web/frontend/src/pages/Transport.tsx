import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { search as searchTransport } from '@store/slices/transportSlice'
import { addBooking } from '@store/slices/bookingsSlice'
import { Badge, SectionHeader } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import { Modal } from '@components/ui/Modal'

const typeIcons: Record<string, string> = { flight: '✈️', train: '🚂', bus: '🚌', cab: '🚖', 'car-rental': '🚗' }
const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Jaipur', 'Goa', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Pune', 'London', 'Paris', 'Tokyo', 'New York', 'Dubai']

export default function Transport() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { results, query } = useAppSelector(s => s.transport)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [type, setType] = useState('')
  const [searched, setSearched] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [bookingDone, setBookingDone] = useState(false)

  const handleSearch = () => {
    dispatch(searchTransport({ from, to, type: type as any }))
    setSearched(true)
  }

  const handleBook = () => {
    if (!selectedItem) return
    dispatch(addBooking({
      type: selectedItem.type,
      itemId: selectedItem.id,
      itemName: `${selectedItem.operator} — ${selectedItem.from} → ${selectedItem.to}`,
      image: selectedItem.image || '',
      startDate: date,
      endDate: date,
      guests: 1,
      totalPrice: selectedItem.price,
      currency: 'USD',
      status: 'confirmed',
      details: { departureTime: selectedItem.departureTime, arrivalTime: selectedItem.arrivalTime, class: selectedItem.class },
    }))
    setBookingDone(true)
  }

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      <div className="page-hero" style={{ height: '42vh' }}>
        <img src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1920&q=80" alt="Transport" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-navy-950/65" />
        <div className="relative z-10 text-center">
          <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">Flights · Trains · Buses · Cabs</p>
          <h1 className="font-playfair text-5xl font-bold text-cream-100 mb-3">Book Your Journey</h1>
          <p className="text-cream-300">Compare and book flights, trains, buses, and cabs seamlessly</p>
        </div>
      </div>

      <div className="container-custom py-10">
        {/* Search card */}
        <div className="card p-6 mb-8 -mt-10 relative z-10 shadow-xl">
          {/* Type tabs */}
          <div className="flex gap-1 mb-5 bg-cream-100 dark:bg-navy-800 rounded-xl p-1 w-fit">
            {[['', 'All'], ['flight', '✈️ Flights'], ['train', '🚂 Trains'], ['bus', '🚌 Buses'], ['cab', '🚖 Cabs'], ['car-rental', '🚗 Rentals']].map(([val, label]) => (
              <button key={val} onClick={() => setType(val)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${type === val ? 'bg-gold-400 text-navy-950' : 'text-navy-500 hover:text-navy-800 dark:hover:text-cream-200'}`}>{label}</button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="label">From</label>
              <input list="cities-from" className="input-field" placeholder="Departure city" value={from} onChange={e => setFrom(e.target.value)} />
              <datalist id="cities-from">{CITIES.map(c => <option key={c} value={c} />)}</datalist>
            </div>
            <div>
              <label className="label">To</label>
              <input list="cities-to" className="input-field" placeholder="Arrival city" value={to} onChange={e => setTo(e.target.value)} />
              <datalist id="cities-to">{CITIES.map(c => <option key={c} value={c} />)}</datalist>
            </div>
            <div>
              <label className="label">Date</label>
              <input type="date" className="input-field" value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="flex items-end">
              <Button variant="primary" fullWidth onClick={handleSearch} icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}>
                Search
              </Button>
            </div>
          </div>
        </div>

        {/* Results */}
        {searched && (
          <div>
            <p className="text-navy-500 text-sm mb-4">{results.length} options found {from && to ? `· ${from} → ${to}` : ''}</p>
            {results.length === 0 ? (
              <div className="text-center py-16 text-navy-400">
                <span className="text-5xl">🔍</span>
                <p className="mt-3">No transport options found. Try adjusting your search.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {results.map((t, i) => (
                  <motion.div key={t.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card card-hover p-4 flex items-center gap-4 rounded-2xl">
                    <div className="w-12 h-12 rounded-xl bg-cream-100 dark:bg-navy-800 flex items-center justify-center text-2xl shrink-0">
                      {typeIcons[t.type] || '🎫'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-semibold text-navy-900 dark:text-cream-200">{t.operator}</p>
                        <Badge label={t.type} variant="navy" />
                        {t.class && <Badge label={t.class} variant="gold" />}
                      </div>
                      <p className="text-navy-500 text-sm">{t.from} → {t.to}</p>
                      <p className="text-navy-400 text-xs mt-0.5">
                        {t.departureTime} → {t.arrivalTime} · {t.duration}
                        {t.stops !== undefined && ` · ${t.stops === 0 ? 'Non-stop' : `${t.stops} stop`}`}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-gold-500 font-bold text-lg">₹{(t.price * 83).toLocaleString()}</p>
                      <p className="text-navy-400 text-xs">per person</p>
                      <Button variant="primary" size="sm" className="mt-2" onClick={() => { setSelectedItem(t); setBookingDone(false) }}>Book</Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {!searched && (
          <div className="text-center py-16 text-navy-400">
            <span className="text-6xl">🌍</span>
            <p className="mt-4 text-lg">Search above to find transport options</p>
            <p className="text-sm mt-2">Flights, trains, buses, cabs & car rentals</p>
          </div>
        )}
      </div>

      {/* Booking modal */}
      <Modal isOpen={!!selectedItem} onClose={() => setSelectedItem(null)} title={bookingDone ? '✅ Booking Confirmed!' : `Book ${selectedItem?.operator}`}>
        {selectedItem && (bookingDone ? (
          <div className="text-center py-4 space-y-4">
            <span className="text-6xl">🎉</span>
            <p className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200">You're booked!</p>
            <p className="text-navy-500 text-sm">{selectedItem.from} → {selectedItem.to} on {date}</p>
            <Button variant="primary" fullWidth onClick={() => { setSelectedItem(null); navigate('/dashboard/bookings') }}>View Bookings</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-cream-50 dark:bg-navy-800 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-navy-500">Operator</span><span className="font-medium text-navy-900 dark:text-cream-200">{selectedItem.operator}</span></div>
              <div className="flex justify-between"><span className="text-navy-500">Route</span><span className="font-medium">{selectedItem.from} → {selectedItem.to}</span></div>
              <div className="flex justify-between"><span className="text-navy-500">Date</span><span className="font-medium">{date}</span></div>
              <div className="flex justify-between"><span className="text-navy-500">Time</span><span className="font-medium">{selectedItem.departureTime} – {selectedItem.arrivalTime}</span></div>
              <div className="flex justify-between font-bold pt-2 border-t border-cream-200 dark:border-navy-700 text-navy-900 dark:text-cream-200"><span>Total</span><span>₹{(selectedItem.price * 83).toLocaleString()}</span></div>
            </div>
            <p className="text-xs text-navy-400 text-center">💳 Demo payment — no real charge</p>
            <div className="space-y-3 border border-cream-300 dark:border-navy-700 rounded-xl p-4">
              <input className="input-field text-sm" placeholder="Card number" />
              <div className="flex gap-3"><input className="input-field text-sm flex-1" placeholder="MM/YY" /><input className="input-field text-sm flex-1" placeholder="CVV" /></div>
            </div>
            <Button variant="primary" fullWidth onClick={handleBook}>Confirm Booking</Button>
          </div>
        ))}
      </Modal>
    </div>
  )
}
