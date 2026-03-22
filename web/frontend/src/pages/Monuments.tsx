import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { monuments } from '@data/monuments'
import { StarRating } from '@components/ui/index'
import SelectableCard from '@components/ui/SelectableCard'

export default function Monuments() {
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('')
  const countries = [...new Set(monuments.map(m => m.location?.country ?? m.country))].sort()
  const filtered = monuments.filter(m =>
    (!search || m.name.toLowerCase().includes(search.toLowerCase()) || (m.location?.country ?? m.country).toLowerCase().includes(search.toLowerCase())) &&
    (!country || (m.location?.country ?? m.country) === country)
  )
  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      <div className="page-hero">
        <img src="https://images.unsplash.com/photo-1548013146-72479768bada?w=1920&q=80" alt="Monuments" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-navy-950/60" />
        <div className="relative z-10 text-center">
          <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">Living History</p>
          <h1 className="font-playfair text-5xl md:text-6xl font-bold text-cream-100 mb-4">World's Iconic Monuments</h1>
          <p className="text-cream-300 max-w-xl mx-auto">Tick the monuments you want — book only what you love</p>
        </div>
      </div>
      <div className="container-custom py-12">
        <div className="flex flex-col md:flex-row gap-3 mb-8">
          <input className="input-field flex-1" placeholder="Search monuments..." value={search} onChange={e => setSearch(e.target.value)} />
          <select className="select-field md:w-48" value={country} onChange={e => setCountry(e.target.value)}>
            <option value="">All Countries</option>
            {countries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-navy-400">No monuments found</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((m, i) => (
              <motion.div key={m._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                <SelectableCard
                  item={{
                    id: m._id,
                    type: 'monument',
                    name: m.name,
                    image: m.images[0],
                    price: m.entryFees?.[0]?.price ? Math.round(m.entryFees[0].price * 83) : 500,
                    unit: 'entry',
                    location: `${m.location?.city ?? m.city}, ${m.location?.country ?? m.country}`,
                  }}
                >
                  <Link to={`/monuments/${m._id}`} className="card card-hover block group rounded-2xl overflow-hidden">
                    <div className="relative h-52 overflow-hidden">
                      <img src={m.images[0]} alt={m.name} className="w-full h-full object-cover img-zoom" loading="lazy" />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <h3 className="font-playfair text-xl font-bold text-cream-100">{m.name}</h3>
                        <p className="text-cream-300 text-xs mt-0.5">{m.location?.city ?? m.city}, {m.location?.country ?? m.country}</p>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <StarRating rating={m.rating} size="sm" />
                        <span className="text-navy-400 text-xs">{m.visitDuration ?? m.duration}</span>
                      </div>
                      <p className="text-navy-500 dark:text-navy-400 text-sm line-clamp-2">{m.shortDescription ?? m.description}</p>
                      <div className="flex items-center justify-between mt-3 text-xs">
                        <span className="text-navy-400">Built: {m.builtYear}</span>
                        <span className="text-gold-500 font-semibold">Entry: {m.entryFees[0]?.price ? `${m.entryFees[0].currency} ${m.entryFees[0].price}` : 'Free'}</span>
                      </div>
                    </div>
                  </Link>
                </SelectableCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
