import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { hotels } from '@data/hotels'
import { StarRating, Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import { Modal } from '@components/ui/Modal'
import { useAppDispatch } from '@hooks/useAppDispatch'
import { addBooking } from '@store/slices/bookingsSlice'

export default function HotelDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [imgIdx, setImgIdx] = useState(0)
  const [showBooking, setShowBooking] = useState(false)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(2)
  const [booked, setBooked] = useState(false)

  const H = hotels.find(h => h._id === id)
  if (!H) return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-navy-950">
      <div className="text-center">
        <span className="text-6xl">🏨</span>
        <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mt-4">Hotel not found</h2>
        <Button variant="primary" className="mt-6" onClick={() => navigate('/hotels')}>Back to Hotels</Button>
      </div>
    </div>
  )

  const nights = checkIn && checkOut ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000)) : 1
  const total = H.pricePerNight * nights * Math.ceil(guests / 2)

  const handleBook = () => {
    dispatch(addBooking({
      type: 'hotel',
      itemId: H._id,
      itemName: H.name,
      image: H.images[0],
      startDate: checkIn || new Date().toISOString().split('T')[0],
      endDate: checkOut || new Date(Date.now() + 86400000).toISOString().split('T')[0],
      guests,
      totalPrice: total,
      currency: 'USD',
      status: 'confirmed',
      details: { city: H.city, starRating: H.starRating },
    }))
    setBooked(true)
  }

  return (
    <div className="bg-cream-50 dark:bg-navy-950 min-h-screen">
      <div className="relative h-[55vh] overflow-hidden">
        <img src={H.images[imgIdx]} alt={H.name} className="w-full h-full object-cover transition-all duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-navy-950/20" />
        <div className="absolute bottom-16 container-custom left-0 right-0">
          <div className="flex items-center gap-1 mb-2">{'★'.repeat(H.starRating).split('').map((s, i) => <span key={i} className="text-gold-400">{s}</span>)}</div>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-cream-50">{H.name}</h1>
          <div className="flex items-center gap-3 mt-2">
            <StarRating rating={H.rating} size="md" showCount count={H.reviewCount} />
            <span className="text-cream-300 text-sm">· {H.city}, {H.country}</span>
          </div>
        </div>
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
          {H.images.map((_, i) => (
            <button key={i} onClick={() => setImgIdx(i)} className={`w-12 h-8 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-gold-400' : 'border-white/30 opacity-60'}`}>
              <img src={H.images[i]} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      <div className="container-custom py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mb-3">About this hotel</h2>
              <p className="text-navy-600 dark:text-navy-300 leading-relaxed">{H.description}</p>
            </div>
            <div className="card p-6">
              <h2 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mb-4">Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {H.amenities.map(a => (
                  <div key={a} className="flex items-center gap-2 text-sm text-navy-600 dark:text-navy-300">
                    <span className="text-gold-400">✓</span> {a}
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-0 overflow-hidden rounded-2xl h-64">
              <MapContainer center={[H.coords?.lat ?? 0, H.coords?.lng ?? 0]} zoom={14} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[H.coords?.lat ?? 0, H.coords?.lng ?? 0]}>
                  <Popup><strong>{H.name}</strong></Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>

          {/* Booking sidebar */}
          <div>
            <div className="card p-6 sticky top-24 space-y-4">
              <div>
                <span className="text-3xl font-bold text-gold-500">₹{(H.pricePerNight * 83).toLocaleString()}</span>
                <span className="text-navy-400 text-sm"> / night</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-xs">Check-in</label>
                  <input type="date" className="input-field text-sm" value={checkIn} onChange={e => setCheckIn(e.target.value)} min={new Date().toISOString().split('T')[0]} />
                </div>
                <div>
                  <label className="label text-xs">Check-out</label>
                  <input type="date" className="input-field text-sm" value={checkOut} onChange={e => setCheckOut(e.target.value)} min={checkIn || new Date().toISOString().split('T')[0]} />
                </div>
              </div>
              <div>
                <label className="label text-xs">Guests</label>
                <select className="select-field" value={guests} onChange={e => setGuests(Number(e.target.value))}>
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} guest{n > 1 ? 's' : ''}</option>)}
                </select>
              </div>
              {checkIn && checkOut && (
                <div className="bg-cream-100 dark:bg-navy-800 rounded-xl p-3 text-sm space-y-1">
                  <div className="flex justify-between text-navy-600 dark:text-navy-300">
                    <span>₹{(H.pricePerNight * 83).toLocaleString()} × {nights} nights</span>
                    <span>₹{(H.pricePerNight * 83 * nights).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-navy-600 dark:text-navy-300">
                    <span>Taxes & fees</span>
                    <span>₹{Math.round(H.pricePerNight * 83 * nights * 0.18).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-navy-900 dark:text-cream-200 border-t border-cream-200 dark:border-navy-700 pt-1 mt-1">
                    <span>Total</span>
                    <span>₹{Math.round(H.pricePerNight * 83 * nights * 1.18).toLocaleString()}</span>
                  </div>
                </div>
              )}
              <Button variant="primary" fullWidth onClick={() => setShowBooking(true)}>Reserve Now</Button>
              <p className="text-center text-navy-400 text-xs">You won't be charged yet</p>
            </div>
          </div>
        </div>
      </div>

      {/* Booking modal */}
      <Modal isOpen={showBooking} onClose={() => setShowBooking(false)} title={booked ? '✅ Booking Confirmed!' : 'Confirm Your Booking'}>
        {booked ? (
          <div className="text-center space-y-4 py-4">
            <span className="text-6xl">🎉</span>
            <p className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200">You're all booked!</p>
            <p className="text-navy-500 text-sm">Your booking at <strong>{H.name}</strong> has been confirmed. Check your dashboard for details.</p>
            <Button variant="primary" fullWidth onClick={() => { setShowBooking(false); navigate('/dashboard/bookings') }}>View My Bookings</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-3 bg-cream-50 dark:bg-navy-800 rounded-xl p-3">
              <img src={H.images[0]} alt={H.name} className="w-16 h-12 object-cover rounded-lg" />
              <div>
                <p className="font-semibold text-navy-900 dark:text-cream-200 text-sm">{H.name}</p>
                <p className="text-navy-400 text-xs">{H.city} · {H.starRating}★</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-cream-50 dark:bg-navy-800 rounded-xl p-3"><p className="text-navy-400 text-xs">Check-in</p><p className="font-medium text-navy-900 dark:text-cream-200">{checkIn || 'Not set'}</p></div>
              <div className="bg-cream-50 dark:bg-navy-800 rounded-xl p-3"><p className="text-navy-400 text-xs">Check-out</p><p className="font-medium text-navy-900 dark:text-cream-200">{checkOut || 'Not set'}</p></div>
            </div>
            <div className="bg-cream-50 dark:bg-navy-800 rounded-xl p-3 text-sm">
              <div className="flex justify-between font-bold text-navy-900 dark:text-cream-200">
                <span>Total (incl. taxes)</span>
                <span>₹{Math.round(total * 83 * 1.18).toLocaleString()}</span>
              </div>
            </div>
            <p className="text-xs text-navy-400 text-center">💳 Payment UI demo — no real charge</p>
            <div className="grid grid-cols-2 gap-3 border border-cream-300 dark:border-navy-700 rounded-xl p-4">
              <div className="col-span-2"><input className="input-field text-sm" placeholder="Card number (demo)" /></div>
              <input className="input-field text-sm" placeholder="MM/YY" />
              <input className="input-field text-sm" placeholder="CVV" />
            </div>
            <Button variant="primary" fullWidth onClick={handleBook}>Confirm Booking</Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
