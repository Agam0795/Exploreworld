import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { setFilters as setGuideFilters } from '@store/slices/guidesSlice'
import { guides } from '@data/guides'
import { StarRating, Badge, Avatar, SectionHeader } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import SelectableCard from '@components/ui/SelectableCard'

export default function Guides() {
  const dispatch = useAppDispatch()
  const { filtered, filters } = useAppSelector(s => s.guides)
  const cities = [...new Set(guides.map(g => g.location))].sort()
  const specialties = [...new Set(guides.flatMap(g => g.specialty))]
  const languages = [...new Set(guides.flatMap(g => g.languages))]

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      <div className="page-hero" style={{ height: '42vh' }}>
        <img src="https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1920&q=80" alt="Guides" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-navy-950/60" />
        <div className="relative z-10 text-center">
          <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">Local Expertise</p>
          <h1 className="font-playfair text-5xl font-bold text-cream-100 mb-3">Find Your Perfect Guide</h1>
          <p className="text-cream-300 max-w-lg mx-auto">Verified local experts for authentic, personalized travel experiences</p>
        </div>
      </div>

      <div className="container-custom py-10">
        {/* Filters */}
        <div className="card p-5 mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <input className="input-field" placeholder="Search guides..." value={filters.search || ''} onChange={e => dispatch(setGuideFilters({ search: e.target.value }))} />
          <select className="select-field" value={filters.city || ''} onChange={e => dispatch(setGuideFilters({ city: e.target.value }))}>
            <option value="">All Locations</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="select-field" value={(filters.languages || [])[0] || ''} onChange={e => dispatch(setGuideFilters({ languages: e.target.value ? [e.target.value] : [] }))}>
            <option value="">Any Language</option>
            {languages.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <select className="select-field" value={filters.minRating?.toString() || ''} onChange={e => dispatch(setGuideFilters({ minRating: e.target.value ? Number(e.target.value) : undefined }))}>
            <option value="">Any Rating</option>
            <option value="4.5">4.5+</option>
            <option value="4">4.0+</option>
          </select>
        </div>

        <div className="flex items-center justify-between mb-6">
          <p className="text-navy-500 text-sm">{filtered.length} guides available</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((g, i) => (
            <motion.div key={g.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <SelectableCard
                item={{
                  id: g.id,
                  type: 'guide',
                  name: g.name,
                  image: g.avatar,
                  price: Math.round(g.pricePerDay * 83),
                  unit: 'day',
                  location: g.location,
                }}
              >
                <Link to={`/guides/${g.id}`} className="card card-hover block p-6 rounded-2xl">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="relative shrink-0">
                      <img src={g.avatar} alt={g.name} className="w-16 h-16 rounded-full object-cover border-2 border-cream-300 dark:border-navy-600" loading="lazy" />
                      {g.isVerified && <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-gold-400 rounded-full flex items-center justify-center text-navy-950 text-[10px] font-bold">✓</span>}
                    </div>
                    <div>
                      <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200">{g.name}</h3>
                      <p className="text-navy-400 text-xs">{g.location}</p>
                      <StarRating rating={g.rating} size="sm" showCount count={g.reviewCount} />
                    </div>
                  </div>
                  <p className="text-navy-500 text-sm line-clamp-3 mb-4">{g.bio}</p>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {g.specialty.slice(0, 3).map(s => <Badge key={s} label={s} variant="navy" />)}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <p className="text-navy-400 text-xs">Languages</p>
                      <p className="text-navy-700 dark:text-cream-300 font-medium">{g.languages.slice(0, 3).join(', ')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-navy-400 text-xs">From</p>
                      <p className="text-gold-500 font-bold text-base">₹{(g.pricePerDay * 83).toLocaleString()}/day</p>
                    </div>
                  </div>
                  {g.isVerified && <div className="mt-3 flex items-center gap-1 text-xs text-green-600 dark:text-green-400"><span>✓</span><span>Verified Local Expert</span></div>}
                </Link>
              </SelectableCard>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
