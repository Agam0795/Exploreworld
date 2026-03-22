import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { addToWishlist, removeFromWishlist } from '@store/slices/wishlistSlice'
import { monuments } from '@data/monuments'
import { StarRating, Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'

export default function MonumentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const wishlist = useAppSelector(s => s.wishlist.items)
  const [imgIdx, setImgIdx] = useState(0)
  const M = monuments.find(m => m._id === id)

  const inWishlist = M ? wishlist.some(w => w.id === M._id && w.type === 'monument') : false

  if (!M) return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-navy-950">
      <div className="text-center">
        <span className="text-6xl">🏛</span>
        <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mt-4">Monument not found</h2>
        <Button variant="primary" className="mt-6" onClick={() => navigate('/monuments')}>Back to Monuments</Button>
      </div>
    </div>
  )

  return (
    <div className="bg-cream-50 dark:bg-navy-950 min-h-screen">
      {/* Gallery hero */}
      <div className="relative h-[60vh] overflow-hidden">
        <img src={M.images[imgIdx]} alt={M.name} className="w-full h-full object-cover transition-all duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-navy-950/20" />
        <div className="absolute bottom-16 container-custom left-0 right-0">
          <p className="text-gold-400 text-xs uppercase tracking-widest mb-2">{M.location?.country ?? M.country}</p>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-cream-50">{M.name}</h1>
          <div className="flex items-center gap-3 mt-2">
            <StarRating rating={M.rating} size="md" />
            <span className="text-cream-300 text-sm">· {M.location?.city ?? M.city}, {M.location?.country ?? M.country}</span>
            <span className="text-cream-300 text-sm">· Built {M.builtYear}</span>
          </div>
        </div>
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-10">
          {M.images.map((img, i) => (
            <button key={i} onClick={() => setImgIdx(i)} className={`w-12 h-8 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-gold-400' : 'border-white/30 opacity-60'}`}>
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      <div className="container-custom py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* History */}
            <div className="card p-6">
              <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mb-4">History & Heritage</h2>
              <p className="text-navy-600 dark:text-navy-300 leading-relaxed">{M.history}</p>
            </div>
            {/* Architecture */}
            {M.architecture && (
              <div className="card p-6">
                <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mb-4">Architecture</h2>
                <p className="text-navy-600 dark:text-navy-300 leading-relaxed">{M.architecture}</p>
              </div>
            )}
            {/* Tips */}
            <div className="card p-6">
              <h2 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mb-4">Visitor Tips</h2>
              <div className="space-y-3">
                {M.tips.map((tip, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="text-gold-400 shrink-0">💡</span>
                    <p className="text-navy-600 dark:text-navy-300 text-sm">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* Map */}
            <div className="card p-0 overflow-hidden rounded-2xl h-64">
              <MapContainer center={[M.location?.coordinates.lat ?? M.coords.lat, M.location?.coordinates.lng ?? M.coords.lng]} zoom={14} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[M.location?.coordinates.lat ?? M.coords.lat, M.location?.coordinates.lng ?? M.coords.lng]}>
                  <Popup><strong>{M.name}</strong></Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card p-5 space-y-3">
              <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200">Visitor Info</h3>
              {[
                { label: 'Timings', val: M.timings.map(t => `${t.day}: ${t.open} - ${t.close}`).join(' | ') },
                { label: 'Entry (Domestic)', val: M.entryFees.find(f => /indian|domestic/i.test(f.category)) ? `${M.entryFees.find(f => /indian|domestic/i.test(f.category))?.currency} ${M.entryFees.find(f => /indian|domestic/i.test(f.category))?.price}` : 'Free' },
                { label: 'Entry (Foreigner)', val: M.entryFees.find(f => /foreign|national/i.test(f.category)) ? `${M.entryFees.find(f => /foreign|national/i.test(f.category))?.currency} ${M.entryFees.find(f => /foreign|national/i.test(f.category))?.price}` : 'Free' },
                { label: 'Visit Duration', val: M.visitDuration ?? M.duration },
                { label: 'Best Time', val: M.bestTimeToVisit },
                { label: 'Dress Code', val: M.dressCode || 'Modest clothing' },
                { label: 'Parking', val: M.parking || 'Available nearby' },
              ].map(s => (
                <div key={s.label} className="flex justify-between text-sm py-1.5 border-b border-cream-200 dark:border-navy-700 last:border-0">
                  <span className="text-navy-500">{s.label}</span>
                  <span className="text-navy-900 dark:text-cream-200 font-medium text-right max-w-[55%]">{s.val}</span>
                </div>
              ))}
            </div>
            {M.accessibility && M.accessibility.length > 0 && (
              <div className="card p-5">
                <h3 className="font-semibold text-navy-900 dark:text-cream-200 mb-3">♿ Accessibility</h3>
                <div className="space-y-1">
                  {M.accessibility.map((a, i) => <p key={i} className="text-sm text-navy-500 flex gap-2"><span className="text-green-500">✓</span>{a}</p>)}
                </div>
              </div>
            )}
            {M.nearbyAttractions && M.nearbyAttractions.length > 0 && (
              <div className="card p-5">
                <h3 className="font-semibold text-navy-900 dark:text-cream-200 mb-3">📍 Nearby</h3>
                <div className="flex flex-wrap gap-2">
                  {M.nearbyAttractions.map(a => <span key={a.name} className="chip text-xs">{a.name}</span>)}
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <Button
                variant="secondary"
                fullWidth
                onClick={() => inWishlist
                  ? dispatch(removeFromWishlist(M._id))
                  : dispatch(addToWishlist({ type: 'monument', item: M }))}
                icon={<svg className={`w-4 h-4 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}
              >
                {inWishlist ? 'Saved' : 'Save'}
              </Button>
              <Button variant="primary" fullWidth onClick={() => navigate(`/itinerary?monument=${encodeURIComponent(M.name)}`)}>🗺 Plan a Visit</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
