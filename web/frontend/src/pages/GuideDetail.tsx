import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { guides } from '@data/guides'
import { StarRating, Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import { Modal } from '@components/ui/Modal'
import { useAppDispatch } from '@hooks/useAppDispatch'
import { addBooking } from '@store/slices/bookingsSlice'

export default function GuideDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [selectedTour, setSelectedTour] = useState<any>(null)
  const [bookDate, setBookDate] = useState('')
  const [guests, setGuests] = useState(2)
  const [booked, setBooked] = useState(false)

  const G = guides.find(g => g.id === id)
  if (!G) return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-navy-950">
      <div className="text-center">
        <span className="text-6xl">🧭</span>
        <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mt-4">Guide not found</h2>
        <Button variant="primary" className="mt-6" onClick={() => navigate('/guides')}>Back to Guides</Button>
      </div>
    </div>
  )

  const handleBook = () => {
    if (!selectedTour) return
    dispatch(addBooking({
      type: 'guide',
      itemId: G.id,
      itemName: `${G.name} — ${selectedTour.name}`,
      image: G.avatar,
      startDate: bookDate || new Date().toISOString().split('T')[0],
      endDate: bookDate || new Date().toISOString().split('T')[0],
      guests,
      totalPrice: selectedTour.price * guests,
      currency: 'USD',
      status: 'confirmed',
      details: { guideName: G.name, tourName: selectedTour.name, location: G.location },
    }))
    setBooked(true)
  }

  return (
    <div className="bg-cream-50 dark:bg-navy-950 min-h-screen">
      {/* Hero */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-navy-900 to-navy-800" />
        <div className="relative z-10 container-custom h-full flex items-end pb-8">
          <div className="flex items-end gap-6">
            <div className="relative">
              <img src={G.avatar} alt={G.name} className="w-24 h-24 md:w-32 md:h-32 rounded-2xl object-cover border-4 border-gold-400 shadow-gold" />
              {G.isVerified && <span className="absolute -bottom-2 -right-2 bg-gold-400 text-navy-950 text-xs font-bold px-2 py-0.5 rounded-full">✓ Verified</span>}
            </div>
            <div>
              <h1 className="font-playfair text-3xl md:text-4xl font-bold text-cream-100">{G.name}</h1>
              <p className="text-navy-300 mt-1">{G.location} · {G.experience} years experience</p>
              <div className="flex items-center gap-3 mt-2">
                <StarRating rating={G.rating} size="md" showCount count={G.reviewCount} />
                <span className="text-gold-400 font-bold">From ${G.pricePerDay}/day</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Bio */}
            <div className="card p-6">
              <h2 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mb-3">About {G.name}</h2>
              <p className="text-navy-600 dark:text-navy-300 leading-relaxed">{G.bio}</p>
            </div>
            {/* Languages & Specialties */}
            <div className="card p-6 grid grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-navy-900 dark:text-cream-200 mb-2">🌐 Languages</h3>
                <div className="flex flex-wrap gap-1">{G.languages.map(l => <Badge key={l} label={l} variant="navy" />)}</div>
              </div>
              <div>
                <h3 className="font-semibold text-navy-900 dark:text-cream-200 mb-2">🎯 Specialties</h3>
                <div className="flex flex-wrap gap-1">{G.specialty.map(s => <Badge key={s} label={s} variant="gold" />)}</div>
              </div>
            </div>
            {/* Tours */}
            <div>
              <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mb-4">Available Tours</h2>
              <div className="space-y-4">
                {G.tours.map((tour, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card p-5 rounded-2xl">
                    {tour.image && <img src={tour.image} alt={tour.name} className="w-full h-40 object-cover rounded-xl mb-4" loading="lazy" />}
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 text-lg">{tour.name}</h3>
                        <p className="text-navy-500 text-sm mt-1">{tour.description}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-navy-400">
                          <span>⏱ {tour.duration}</span>
                          <span>👥 Max {tour.groupSize} people</span>
                          {tour.includes && <span>✓ {tour.includes.slice(0, 2).join(', ')}</span>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-gold-500 font-bold text-xl">${tour.price}</p>
                        <p className="text-navy-400 text-xs">per person</p>
                        <Button variant="primary" size="sm" className="mt-2" onClick={() => { setSelectedTour(tour); setBooked(false) }}>Book Tour</Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card p-5 space-y-3">
              <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200">Quick Info</h3>
              {[
                { label: 'Based in', val: G.location },
                { label: 'Experience', val: `${G.experience} years` },
                { label: 'Tours completed', val: `${G.toursCompleted}+` },
                { label: 'Response time', val: G.responseTime || 'Within 2 hours' },
              ].map(s => (
                <div key={s.label} className="flex justify-between text-sm py-1.5 border-b border-cream-200 dark:border-navy-700 last:border-0">
                  <span className="text-navy-500">{s.label}</span>
                  <span className="text-navy-900 dark:text-cream-200 font-medium">{s.val}</span>
                </div>
              ))}
            </div>
            <div className="card p-5">
              <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-3">Book a Private Tour</h3>
              <p className="text-navy-500 text-sm mb-4">Don't see the right tour? Contact {G.name.split(' ')[0]} for a custom itinerary designed just for you.</p>
              <Button variant="secondary" fullWidth>💬 Send Message</Button>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={!!selectedTour} onClose={() => setSelectedTour(null)} title={booked ? '✅ Tour Booked!' : `Book: ${selectedTour?.name}`}>
        {selectedTour && (booked ? (
          <div className="text-center py-4 space-y-4">
            <span className="text-6xl">🎉</span>
            <p className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200">See you on the tour!</p>
            <Button variant="primary" fullWidth onClick={() => { setSelectedTour(null); navigate('/dashboard/bookings') }}>View Bookings</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label text-xs">Date</label>
                <input type="date" className="input-field text-sm" value={bookDate} onChange={e => setBookDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
              </div>
              <div>
                <label className="label text-xs">Guests</label>
                <select className="select-field text-sm" value={guests} onChange={e => setGuests(Number(e.target.value))}>
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>
            <div className="bg-cream-50 dark:bg-navy-800 rounded-xl p-3 text-sm">
              <div className="flex justify-between font-bold text-navy-900 dark:text-cream-200">
                <span>Total ({guests} person{guests > 1 ? 's' : ''})</span>
                <span>${selectedTour.price * guests}</span>
              </div>
            </div>
            <Button variant="primary" fullWidth onClick={handleBook}>Confirm Booking</Button>
          </div>
        ))}
      </Modal>
    </div>
  )
}
