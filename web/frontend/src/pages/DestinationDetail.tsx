import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { addToWishlist, removeFromWishlist } from '@store/slices/wishlistSlice'
import { getDestinationBySlug } from '@data/destinations'
import { hotels } from '@data/hotels'
import { StarRating, Badge, Skeleton } from '@components/ui/index'
import { Button } from '@components/ui/Button'

export default function DestinationDetail() {
  const { slug } = useParams<{ slug: string }>()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const wishlist = useAppSelector(s => s.wishlist.items)
  const [activeTab, setActiveTab] = useState<'overview' | 'hotels' | 'map' | 'tips'>('overview')
  const [imgIdx, setImgIdx] = useState(0)

  const dest = getDestinationBySlug(slug || '')
  const nearbyHotels = hotels.filter(h => h.city.toLowerCase() === dest?.city?.toLowerCase()).slice(0, 3)
  const inWishlist = wishlist.some(w => w.id === dest?._id && w.type === 'destination')

  if (!dest) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-navy-950">
        <div className="text-center">
          <span className="text-6xl">🗺</span>
          <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mt-4">Destination not found</h2>
          <Button variant="primary" className="mt-6" onClick={() => navigate('/destinations')}>Back to Destinations</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-cream-50 dark:bg-navy-950 min-h-screen">
      {/* Image gallery hero */}
      <div className="relative h-[65vh] min-h-[450px] overflow-hidden">
        <img src={dest.images[imgIdx]} alt={dest.name} className="w-full h-full object-cover transition-all duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-navy-950/20" />

        {/* Gallery thumbnails */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {dest.images.map((img, i) => (
            <button key={i} onClick={() => setImgIdx(i)} className={`w-14 h-10 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-gold-400 opacity-100' : 'border-white/30 opacity-60 hover:opacity-80'}`}>
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>

        {/* Title overlay */}
        <div className="absolute bottom-16 left-0 right-0 container-custom flex items-end justify-between gap-4">
          <div>
            <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-2">{dest.country}</p>
            <h1 className="font-playfair text-4xl md:text-5xl font-bold text-cream-50 drop-shadow-lg">{dest.name}</h1>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <StarRating rating={dest.rating} size="md" showCount count={dest.reviewCount} />
              <span className="text-cream-300 text-sm">·</span>
              <span className="text-cream-300 text-sm flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
                {dest.city}, {dest.country}
              </span>
              {dest.popularWith?.includes('Hidden Gem') && <Badge label="💎 Hidden Gem" variant="gold" />}
              {dest.popularWith?.includes('Trending') && <Badge label="🔥 Trending" variant="red" />}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => inWishlist
                ? dispatch(removeFromWishlist(dest._id))
                : dispatch(addToWishlist({ type: 'destination', item: dest }))}
              icon={<svg className={`w-4 h-4 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}
            >
              {inWishlist ? 'Saved' : 'Save'}
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate(`/itinerary?destination=${encodeURIComponent(dest.name)}`)}>
              🗺 Plan Itinerary
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container-custom py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: tabs */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="flex gap-1 mb-6 bg-cream-200 dark:bg-navy-800 rounded-2xl p-1">
              {(['overview', 'hotels', 'map', 'tips'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all capitalize ${activeTab === tab ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-cream-200 shadow-sm' : 'text-navy-500 hover:text-navy-700'}`}>
                  {tab === 'hotels' ? '🏨 Hotels' : tab === 'map' ? '🗺 Map' : tab === 'tips' ? '💡 Tips' : '📖 Overview'}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <p className="text-navy-600 dark:text-navy-300 leading-relaxed">{dest.description}</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Best Time', value: dest.bestSeason?.join(', ') || 'Year-round', icon: '🗓' },
                    { label: 'Budget', value: dest.budgetTier, icon: '💰' },
                    { label: 'Language', value: dest.language || 'English', icon: '🗣' },
                    { label: 'Currency', value: dest.currency || 'USD', icon: '💵' },
                  ].map(s => (
                    <div key={s.label} className="card p-4 text-center">
                      <span className="text-2xl">{s.icon}</span>
                      <p className="text-navy-400 text-xs mt-1">{s.label}</p>
                      <p className="font-semibold text-navy-900 dark:text-cream-200 text-sm mt-0.5">{s.value}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <h3 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mb-3">Top Activities</h3>
                  <div className="flex flex-wrap gap-2">
                    {dest.activities?.map(a => (
                      <span key={a} className="chip">{a}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mb-3">Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {dest.category?.map(cat => <span key={cat} className="chip text-xs">#{cat}</span>)}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'hotels' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                {nearbyHotels.length > 0 ? nearbyHotels.map(h => (
                  <Link key={h._id} to={`/hotels/${h._id}`} className="card card-hover flex gap-4 p-4 rounded-2xl overflow-hidden">
                    <img src={h.images[0]} alt={h.name} className="w-28 h-20 object-cover rounded-xl shrink-0" loading="lazy" />
                    <div>
                      <h4 className="font-playfair font-bold text-navy-900 dark:text-cream-200">{h.name}</h4>
                      <p className="text-navy-400 text-xs mt-0.5">{'★'.repeat(h.starRating)} · {h.city}</p>
                      <StarRating rating={h.rating} size="sm" />
                      <p className="text-gold-500 font-semibold text-sm mt-1">₹{(h.pricePerNight * 83).toLocaleString()}/night</p>
                    </div>
                  </Link>
                )) : (
                  <div className="text-center py-12 text-navy-400">
                    <span className="text-4xl">🏨</span>
                    <p className="mt-3">No hotels listed for this destination yet</p>
                    <Link to="/hotels" className="btn-primary inline-block mt-4">Browse All Hotels</Link>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'map' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="rounded-2xl overflow-hidden h-96 border border-cream-300 dark:border-navy-700">
                  <MapContainer center={[dest.coords.lat, dest.coords.lng]} zoom={10} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={[dest.coords.lat, dest.coords.lng]}>
                      <Popup><strong>{dest.name}</strong><br />{dest.city}, {dest.country}</Popup>
                    </Marker>
                  </MapContainer>
                </div>
              </motion.div>
            )}

            {activeTab === 'tips' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                {dest.tips?.map((tip: string, i: number) => (
                  <div key={i} className="card p-4 flex gap-3">
                    <span className="text-gold-400 text-lg shrink-0">💡</span>
                    <p className="text-navy-600 dark:text-navy-300 text-sm">{tip}</p>
                  </div>
                ))}
                {(!dest.tips || dest.tips.length === 0) && (
                  <div className="card p-6 space-y-3">
                    {['Always carry local currency for small shops and markets.', 'Book accommodation well in advance during peak season.', 'Respect local customs and dress codes, especially at religious sites.', "Try local street food — it's often the most authentic culinary experience.", 'Download offline maps before your trip in case of poor connectivity.'].map((tip, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="text-gold-400 shrink-0">💡</span>
                        <p className="text-navy-600 dark:text-navy-300 text-sm">{tip}</p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>

          {/* Right: sidebar */}
          <div className="space-y-4">
            <div className="card p-5 space-y-4">
              <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200">Plan This Trip</h3>
              <div className="space-y-2 text-sm">
                {[
                  { label: 'Best time to visit', val: dest.bestSeason?.join(', ') || 'Year-round' },
                  { label: 'Budget range', val: dest.budgetTier },
                  { label: 'Ideal duration', val: '5–7 days' },
                  { label: 'Visa required', val: 'Check requirements' },
                ].map(s => (
                  <div key={s.label} className="flex justify-between items-start gap-2 py-2 border-b border-cream-200 dark:border-navy-700 last:border-0">
                    <span className="text-navy-500">{s.label}</span>
                    <span className="text-navy-900 dark:text-cream-200 font-medium text-right">{s.val}</span>
                  </div>
                ))}
              </div>
              <Button variant="primary" fullWidth onClick={() => navigate(`/itinerary?destination=${encodeURIComponent(dest.name)}`)}>
                🗺 Create Itinerary
              </Button>
              <Link to="/visa" className="block text-center text-gold-500 text-sm hover:text-gold-400 transition-colors">Check Visa Requirements →</Link>
            </div>

            <div className="card p-5">
              <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-3">Categories & Mood</h3>
              <div className="flex flex-wrap gap-2">
                {dest.category?.map(c => <Badge key={c} label={c} variant="gold" />)}
                {dest.popularWith?.map(m => <Badge key={m} label={m} variant="navy" />)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
