import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { setFilters as setHotelFilters } from '@store/slices/hotelsSlice'
import { addToWishlist, removeFromWishlist } from '@store/slices/wishlistSlice'
import { hotels } from '@data/hotels'
import { StarRating, Badge, Skeleton } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import SelectableCard from '@components/ui/SelectableCard'
import type { Hotel } from '../types'

export default function Hotels() {
  const dispatch = useAppDispatch()
  const { filtered, filters } = useAppSelector(s => s.hotels)
  const wishlist = useAppSelector(s => s.wishlist.items)
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const cities = [...new Set(hotels.map(h => h.city))].sort()

  const inWishlist = (id: string) => wishlist.some(w => w.id === id && w.type === 'hotel')

  const toggleWishlist = (h: Hotel) => {
    if (inWishlist(h._id)) dispatch(removeFromWishlist(h._id))
    else dispatch(addToWishlist({ type: 'hotel', item: h }))
  }

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      <div className="page-hero" style={{ height: '45vh' }}>
        <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1920&q=80" alt="Hotels" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-navy-950/60" />
        <div className="relative z-10 text-center">
          <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">World-Class Stays</p>
          <h1 className="font-playfair text-5xl font-bold text-cream-100 mb-3">Luxury Hotels</h1>
          <p className="text-cream-300 max-w-lg mx-auto">Handpicked properties that redefine comfort and elegance</p>
        </div>
      </div>

      <div className="container-custom py-10">
        {/* Filters */}
        <div className="card p-5 mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <input className="input-field" placeholder="Search hotels..." value={filters.search || ''} onChange={e => dispatch(setHotelFilters({ search: e.target.value }))} />
          <select className="select-field" value={filters.city || ''} onChange={e => dispatch(setHotelFilters({ city: e.target.value }))}>
            <option value="">All Cities</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="select-field" value={filters.starRating?.toString() || ''} onChange={e => dispatch(setHotelFilters({ starRating: e.target.value ? Number(e.target.value) : undefined }))}>
            <option value="">Any Star Rating</option>
            {[5, 4, 3].map(n => <option key={n} value={n}>{n} Stars</option>)}
          </select>
          <select className="select-field" value={`${filters.minPrice ?? ''}-${filters.maxPrice ?? ''}`} onChange={e => {
            const [min, max] = e.target.value.split('-')
            dispatch(setHotelFilters({ minPrice: min ? Number(min) : undefined, maxPrice: max ? Number(max) : undefined }))
          }}>
            <option value="-">Any Price</option>
            <option value="0-100">Under $100</option>
            <option value="100-300">$100–$300</option>
            <option value="300-600">$300–$600</option>
            <option value="600-99999">$600+</option>
          </select>
        </div>

        <div className="flex items-center justify-between mb-6">
          <p className="text-navy-500 text-sm">{filtered.length} hotels found</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((h, i) => (
            <motion.div key={h._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}>
              <SelectableCard
                item={{
                  id: h._id,
                  type: 'hotel',
                  name: h.name,
                  image: h.images[0],
                  price: Math.round(h.pricePerNight * 83),
                  unit: 'night',
                  location: `${h.city}, ${h.country}`,
                }}
                className="relative rounded-2xl overflow-hidden"
              >
                <div className="card card-hover group">
                  <Link to={`/hotels/${h._id}`}>
                    <div className="relative h-52 overflow-hidden">
                      <img src={h.images[0]} alt={h.name} className="w-full h-full object-cover img-zoom" loading="lazy" />
                      <div className="absolute top-3 left-10 flex gap-1">
                        {'★'.repeat(h.starRating).split('').map((s, j) => <span key={j} className="text-gold-400 text-xs">{s}</span>)}
                      </div>
                      {h.isFeatured && <span className="absolute top-3 right-12"><Badge label="Featured" variant="gold" /></span>}
                    </div>
                    <div className="p-5">
                      <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 text-lg mb-1">{h.name}</h3>
                      <p className="text-navy-400 text-xs mb-2">{h.city}, {h.country}</p>
                      <div className="flex items-center gap-2 mb-3">
                        <StarRating rating={h.rating} size="sm" />
                        <span className="text-navy-400 text-xs">({h.reviewCount} reviews)</span>
                      </div>
                      <p className="text-navy-500 text-sm line-clamp-2 mb-3">{h.description}</p>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {h.amenities.slice(0, 4).map(a => <span key={a} className="chip text-[10px]">{a}</span>)}
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-gold-500 font-bold text-lg">₹{(h.pricePerNight * 83).toLocaleString()}</span>
                          <span className="text-navy-400 text-xs">/night</span>
                        </div>
                        <Button variant="primary" size="sm" onClick={e => { e.preventDefault(); navigate(`/hotels/${h._id}`) }}>Book Now</Button>
                      </div>
                    </div>
                  </Link>
                  <button onClick={() => toggleWishlist(h)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/40 transition-all z-10">
                    <svg className={`w-4 h-4 ${inWishlist(h._id) ? 'text-red-500 fill-red-500' : 'text-white'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  </button>
                </div>
              </SelectableCard>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
