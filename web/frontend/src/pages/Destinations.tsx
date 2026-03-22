import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { setFilters, clearFilters, setViewMode } from '@store/slices/destinationsSlice'
import { addToWishlist, removeFromWishlist } from '@store/slices/wishlistSlice'
import { destinations } from '@data/destinations'
import { StarRating, Badge, Skeleton, Spinner, SectionHeader } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import SelectableCard from '@components/ui/SelectableCard'
import type { Destination } from '../types'

const COUNTRIES = [...new Set(destinations.map(d => d.country))].sort()
const CATEGORIES = [...new Set(destinations.flatMap(d => d.category))]
const SEASONS = ['spring', 'summer', 'monsoon', 'autumn', 'winter']
const MOODS = ['adventure', 'beach', 'cultural', 'wildlife', 'romantic', 'spiritual', 'culinary', 'wellness']

export default function Destinations() {
  const dispatch = useAppDispatch()
  const [params] = useSearchParams()
  const { filtered, filters, viewMode } = useAppSelector(s => s.destinations)
  const wishlist = useAppSelector(s => s.wishlist.items)
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = params.get('q') || ''
    const mood = params.get('mood') || ''
    if (q || mood) dispatch(setFilters({ search: q, mood: mood ? [mood] : [] }))
    setTimeout(() => setLoading(false), 500)
  }, [params])

  const isInWishlist = (id: string) => wishlist.some(w => w.id === id && w.type === 'destination')

  const toggleWishlist = (d: Destination) => {
    if (isInWishlist(d._id)) {
      dispatch(removeFromWishlist(d._id))
    } else {
      dispatch(addToWishlist({ type: 'destination', item: d }))
    }
  }

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      {/* Page hero */}
      <div className="page-hero">
        <img src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1920&q=80" alt="Destinations" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-navy-950/70" />
        <div className="relative z-10 text-center">
          <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">200+ Destinations</p>
          <h1 className="font-playfair text-5xl md:text-6xl font-bold text-cream-100 mb-4">Explore the World</h1>
          <p className="text-cream-300 text-lg max-w-xl mx-auto">Find your next adventure from our curated collection of breathtaking destinations</p>
        </div>
      </div>

      <div className="container-custom py-12">
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowFilters(v => !v)} className="btn-secondary flex items-center gap-2 text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707l-6 6A1 1 0 0014 13v6a1 1 0 01-.553.894l-4-2A1 1 0 019 17v-4a1 1 0 01.293-.707l6-6A1 1 0 0016 6V5H4v1" /></svg>
              Filters {filters.country || filters.search || (filters.mood?.length ?? 0) > 0 ? <span className="w-2 h-2 bg-gold-400 rounded-full" /> : null}
            </button>
            {(filters.country || filters.search || (filters.mood?.length ?? 0) > 0) && (
              <button onClick={() => dispatch(clearFilters())} className="text-sm text-navy-400 hover:text-red-400 transition-colors">✕ Clear</button>
            )}
            <span className="text-navy-500 text-sm">{filtered.length} destinations</span>
          </div>
          <div className="flex items-center gap-2">
            {/* View toggle */}
            {(['grid', 'list'] as const).map(v => (
              <button key={v} onClick={() => dispatch(setViewMode(v))} className={`p-2 rounded-lg transition-all ${viewMode === v ? 'bg-gold-400/20 text-gold-400' : 'text-navy-400 hover:bg-cream-200 dark:hover:bg-navy-800'}`}>
                {v === 'grid' ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Filter panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="card p-6 mb-8 overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <label className="label">Search</label>
                  <input className="input-field" placeholder="Destination name or country..." value={filters.search || ''} onChange={e => dispatch(setFilters({ search: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Country</label>
                  <select className="select-field" value={filters.country || ''} onChange={e => dispatch(setFilters({ country: e.target.value }))}>
                    <option value="">All Countries</option>
                    {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Budget</label>
                  <select className="select-field" value={filters.budgetTier || ''} onChange={e => dispatch(setFilters({ budgetTier: e.target.value as any || undefined }))}>
                    <option value="">Any Budget</option>
                    <option value="budget">Budget (under $500)</option>
                    <option value="mid-range">Mid-range ($500–1500)</option>
                    <option value="luxury">Luxury ($1500+)</option>
                  </select>
                </div>
                <div>
                  <label className="label">Best Season</label>
                  <select className="select-field" value={filters.season || ''} onChange={e => dispatch(setFilters({ season: (e.target.value as import('../types').Season) || undefined }))}>
                    <option value="">Any Season</option>
                    {SEASONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-4">
                <label className="label">Travel Mood</label>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map(mood => (
                    <button
                      key={mood}
                      onClick={() => {
                        const current = filters.mood || []
                        dispatch(setFilters({ mood: current.includes(mood) ? current.filter(m => m !== mood) : [...current, mood] }))
                      }}
                      className={`chip text-xs transition-all ${(filters.mood || []).includes(mood) ? 'bg-gold-400/20 text-gold-500 border-gold-400/50' : 'hover:bg-cream-200 dark:hover:bg-navy-700'}`}
                    >
                      {mood}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <span className="text-6xl">🔍</span>
            <p className="text-navy-400 mt-4 text-lg">No destinations found matching your filters</p>
            <button onClick={() => dispatch(clearFilters())} className="btn-primary mt-4">Clear Filters</button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((d, i) => (
              <motion.div key={d._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.05, 0.5) }}>
                <SelectableCard
                  item={{
                    id: d._id,
                    type: 'destination',
                    name: d.name,
                    image: d.images[0],
                    price: d.budgetTier === 'luxury' ? 250000 : d.budgetTier === 'mid-range' ? 80000 : 30000,
                    unit: 'trip',
                    location: `${d.city}, ${d.country}`,
                  }}
                  className="group relative card card-hover rounded-2xl overflow-hidden"
                >
                  <Link to={`/destinations/${d.slug}`}>
                    <div className="relative h-48 overflow-hidden">
                      <img src={d.images[0]} alt={d.name} className="w-full h-full object-cover img-zoom" loading="lazy" />
                      {d.isHiddenGem && <span className="absolute top-2 left-10"><Badge label="💎 Hidden Gem" variant="gold" /></span>}
                      {d.isTrending && <span className="absolute top-2 left-10"><Badge label="🔥 Trending" variant="red" /></span>}
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200">{d.name}</h3>
                        <StarRating rating={d.rating} size="sm" />
                      </div>
                      <p className="text-navy-400 text-xs mb-2">{d.city}, {d.country}</p>
                      <p className="text-navy-500 text-sm line-clamp-2 mb-3">{d.tagline}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-gold-500 font-semibold text-sm">{d.budgetTier}</span>
                        <span className="text-navy-400 text-xs">{d.bestSeason.join(' / ')}</span>
                      </div>
                    </div>
                  </Link>
                  <button onClick={() => toggleWishlist(d)} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/40 transition-all">
                    <svg className={`w-4 h-4 ${isInWishlist(d._id) ? 'text-red-500 fill-red-500' : 'text-white'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  </button>
                </SelectableCard>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((d, i) => (
              <motion.div key={d._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i * 0.04, 0.4) }}>
                <Link to={`/destinations/${d.slug}`} className="card card-hover flex gap-4 p-4 rounded-2xl overflow-hidden">
                  <img src={d.images[0]} alt={d.name} className="w-32 h-24 object-cover rounded-xl shrink-0" loading="lazy" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200">{d.name}, {d.country}</h3>
                      <StarRating rating={d.rating} size="sm" />
                    </div>
                    <p className="text-navy-500 text-sm mt-1 line-clamp-2">{d.tagline}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-gold-500 font-semibold text-sm">{d.budgetTier}</span>
                      <span className="text-navy-400 text-xs">· Best: {d.bestSeason.join(', ')}</span>
                      {d.isHiddenGem && <Badge label="Hidden Gem" variant="gold" />}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
