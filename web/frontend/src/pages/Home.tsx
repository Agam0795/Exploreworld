import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { getFeaturedDestinations, getHiddenGems, destinations } from '@data/destinations'
import { monuments } from '@data/monuments'
import { packages } from '@data/packages'
import { guides } from '@data/guides'
import { addToWishlist, removeFromWishlist } from '@store/slices/wishlistSlice'
import { StarRating, Badge, Skeleton, SectionHeader } from '@components/ui/index'

// ─── HERO ────────────────────────────────────────────────────────────────────
const heroSlides = [
  { image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80', tag: 'Himalayas', title: 'Touch the Clouds', sub: 'Trek through majestic Himalayan trails' },
  { image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1920&q=80', tag: 'Bali', title: 'Soulful Serenity', sub: 'Discover paradise among emerald terraces' },
  { image: 'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=1920&q=80', tag: 'Santorini', title: 'Golden Hour Forever', sub: 'Where every sunset tells a love story' },
  { image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1920&q=80', tag: 'Kyoto', title: 'Ancient Whispers', sub: 'Walk through centuries of Japanese elegance' },
]

function HeroSection() {
  const [current, setCurrent] = useState(0)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, 200])

  useEffect(() => {
    const id = setInterval(() => setCurrent(c => (c + 1) % heroSlides.length), 6000)
    return () => clearInterval(id)
  }, [])

  return (
    <section className="relative h-screen min-h-[600px] overflow-hidden">
      {/* Parallax background */}
      <motion.div style={{ y }} className="absolute inset-0 scale-110">
        <AnimatePresence mode="wait">
          <motion.img
            key={current}
            src={heroSlides[current].image}
            alt={heroSlides[current].tag}
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          />
        </AnimatePresence>
      </motion.div>

      <div className="hero-overlay absolute inset-0" />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-4">
            {heroSlides[current].tag}
          </p>
          <h1 className="font-playfair text-5xl md:text-7xl lg:text-8xl font-bold text-cream-50 leading-tight mb-6 drop-shadow-2xl">
            {heroSlides[current].title}
          </h1>
          <p className="text-cream-300 text-lg md:text-xl max-w-xl mx-auto mb-10">{heroSlides[current].sub}</p>

          {/* Search bar */}
          <div className="search-glass max-w-xl mx-auto flex items-center gap-3 mb-8">
            <svg className="w-5 h-5 text-cream-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && search && navigate(`/destinations?q=${encodeURIComponent(search)}`)}
              placeholder="Search destinations, monuments, hotels..."
              className="flex-1 bg-transparent text-cream-100 placeholder-cream-400 outline-none text-sm"
            />
            <button
              onClick={() => search && navigate(`/destinations?q=${encodeURIComponent(search)}`)}
              className="btn-primary text-xs px-4 py-2 rounded-lg shrink-0"
            >
              Search
            </button>
          </div>

          {/* Quick mood chips */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {['🏔 Adventure', '🏖 Beach', '🏛 Culture', '🌿 Nature', '🍽 Culinary', '💑 Romantic'].map(mood => (
              <button
                key={mood}
                onClick={() => navigate(`/destinations?mood=${mood.split(' ')[1].toLowerCase()}`)}
                className="chip text-xs border border-white/20 hover:bg-white/20 hover:text-gold-300 transition-all"
              >
                {mood}
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {heroSlides.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`w-8 h-1 rounded-full transition-all ${i === current ? 'bg-gold-400' : 'bg-white/30'}`} />
        ))}
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 right-8 z-10 flex flex-col items-center gap-2 text-cream-400">
        <span className="text-xs tracking-widest uppercase" style={{ writingMode: 'vertical-rl' }}>Scroll</span>
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-px h-8 bg-gradient-to-b from-gold-400 to-transparent" />
      </div>
    </section>
  )
}

// ─── STATS ───────────────────────────────────────────────────────────────────
function StatsBar() {
  const stats = [
    { value: '50+', label: 'Countries' },
    { value: '200+', label: 'Destinations' },
    { value: '10K+', label: 'Happy Travelers' },
    { value: '500+', label: 'Expert Guides' },
    { value: '4.9★', label: 'Average Rating' },
  ]
  return (
    <section className="bg-navy-900 py-8 border-y border-navy-800">
      <div className="container-custom">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <p className="font-playfair text-3xl md:text-4xl font-bold text-gold-400">{s.value}</p>
              <p className="text-navy-400 text-xs uppercase tracking-wider mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── MOOD SECTION ────────────────────────────────────────────────────────────
const moods = [
  { emoji: '🏔', label: 'Adventure', description: 'Trek, climb, conquer', color: 'from-emerald-600/80 to-emerald-900/80', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80', query: 'adventure' },
  { emoji: '🏖', label: 'Beach Bliss', description: 'Sun, sand & sea', color: 'from-cyan-600/80 to-cyan-900/80', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80', query: 'beach' },
  { emoji: '🏛', label: 'Culture', description: 'Art, history, heritage', color: 'from-amber-600/80 to-amber-900/80', image: 'https://images.unsplash.com/photo-1555992336-03a23c7b20ee?w=600&q=80', query: 'culture' },
  { emoji: '🌿', label: 'Nature', description: 'Forest, wildlife, peace', color: 'from-green-700/80 to-green-950/80', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&q=80', query: 'nature' },
  { emoji: '💑', label: 'Romance', description: 'Honeymoon & getaways', color: 'from-rose-600/80 to-rose-900/80', image: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=600&q=80', query: 'romantic' },
]

function MoodSection() {
  const navigate = useNavigate()
  return (
    <section className="section-wrapper bg-cream-50 dark:bg-navy-950">
      <div className="container-custom">
        <SectionHeader eyebrow="Find Your Vibe" title="Choose Your Travel Mood" centered />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {moods.map((mood, i) => (
            <motion.button
              key={mood.label}
              onClick={() => navigate(`/destinations?mood=${mood.query}`)}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ scale: 1.03 }}
              className="relative rounded-2xl overflow-hidden h-48 cursor-pointer group text-left"
            >
              <img src={mood.image} alt={mood.label} className="absolute inset-0 w-full h-full object-cover img-zoom" />
              <div className={`absolute inset-0 bg-gradient-to-t ${mood.color}`} />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                <span className="text-4xl mb-2">{mood.emoji}</span>
                <p className="font-playfair text-white font-bold text-lg">{mood.label}</p>
                <p className="text-white/70 text-xs mt-1">{mood.description}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── FEATURED DESTINATIONS ────────────────────────────────────────────────────
function DestinationCard({ d }: { d: ReturnType<typeof getFeaturedDestinations>[0] }) {
  const dispatch = useAppDispatch()
  const wishlist = useAppSelector(s => s.wishlist.items)
  const inWishlist = wishlist.some(w => w.id === d._id && w.type === 'destination')

  return (
    <motion.div
      whileHover={{ y: -6 }}
      className="card card-hover group relative overflow-hidden rounded-2xl cursor-pointer shrink-0 w-72 md:w-80"
    >
      <Link to={`/destinations/${d.slug}`} className="block">
        <div className="relative h-52 overflow-hidden rounded-t-2xl">
          <img src={d.images[0]} alt={d.name} className="w-full h-full object-cover img-zoom" loading="lazy" />
          {d.isHiddenGem && <span className="absolute top-3 left-3"><Badge label="Hidden Gem" variant="gold" /></span>}
          {d.isTrending && <span className="absolute top-3 left-3"><Badge label="🔥 Trending" variant="red" /></span>}
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="font-playfair font-bold text-lg text-navy-900 dark:text-cream-200">{d.name}</h3>
              <p className="text-navy-500 text-xs flex items-center gap-1 mt-0.5">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {d.city}, {d.country}
              </p>
            </div>
            <StarRating rating={d.rating} size="sm" />
          </div>
          <p className="text-navy-600 dark:text-navy-400 text-sm line-clamp-2 mb-3">{d.tagline}</p>
          <div className="flex items-center justify-between">
            <span className="text-gold-500 font-semibold text-sm">{d.budgetTier}</span>
            <div className="flex items-center gap-1">
              {d.category.slice(0, 2).map(tag => <span key={tag} className="chip text-[10px]">{tag}</span>)}
            </div>
          </div>
        </div>
      </Link>
      <button
        onClick={e => { e.preventDefault(); inWishlist ? dispatch(removeFromWishlist(d._id)) : dispatch(addToWishlist({ type: 'destination', item: d })) }}
        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/40 transition-all"
      >
        <svg className={`w-5 h-5 transition-colors ${inWishlist ? 'text-red-500 fill-red-500' : 'text-white'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
      </button>
    </motion.div>
  )
}

function FeaturedDestinations() {
  const featured = getFeaturedDestinations()
  const scrollRef = useRef<HTMLDivElement>(null)
  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: dir === 'right' ? 320 : -320, behavior: 'smooth' })
  }
  return (
    <section className="section-wrapper">
      <div className="container-custom">
        <div className="flex items-end justify-between mb-10">
          <SectionHeader eyebrow="Curated With Love" title="Featured Destinations" />
          <div className="flex items-center gap-3">
            <button onClick={() => scroll('left')} className="w-10 h-10 rounded-full border border-cream-300 dark:border-navy-700 flex items-center justify-center text-navy-600 dark:text-cream-300 hover:border-gold-400 hover:text-gold-400 transition-all">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button onClick={() => scroll('right')} className="w-10 h-10 rounded-full border border-cream-300 dark:border-navy-700 flex items-center justify-center text-navy-600 dark:text-cream-300 hover:border-gold-400 hover:text-gold-400 transition-all">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
            <Link to="/destinations" className="text-gold-500 text-sm font-semibold hover:text-gold-400 transition-colors">View All →</Link>
          </div>
        </div>
        <div ref={scrollRef} className="flex gap-6 overflow-x-auto scrollbar-hide pb-4">
          {featured.map((d, i) => (
            <motion.div key={d._id} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <DestinationCard d={d} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── MONUMENTS ───────────────────────────────────────────────────────────────
function MonumentsSection() {
  return (
    <section className="section-wrapper bg-navy-950">
      <div className="container-custom">
        <div className="flex items-end justify-between mb-10">
          <SectionHeader eyebrow="Living History" title="Iconic World Monuments" />
          <Link to="/monuments" className="text-gold-400 text-sm font-semibold hover:text-gold-300 transition-colors">Explore All →</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {monuments.slice(0, 6).map((m, i) => (
            <motion.div key={m._id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link to={`/monuments/${m._id}`} className="block group relative rounded-2xl overflow-hidden h-64">
                <img src={m.images[0]} alt={m.name} className="w-full h-full object-cover img-zoom" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="font-playfair text-xl font-bold text-cream-100">{m.name}</h3>
                  <p className="text-navy-300 text-xs flex items-center gap-1 mt-1">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    {m.city}, {m.country}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <StarRating rating={m.rating} size="sm" />
                    <span className="text-cream-400 text-xs">{m.rating}</span>
                  </div>
                </div>
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-white text-xs">{m.visitDuration}</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── PACKAGES ────────────────────────────────────────────────────────────────
function PackagesSection() {
  return (
    <section className="section-wrapper bg-cream-100 dark:bg-navy-900">
      <div className="container-custom">
        <div className="flex items-end justify-between mb-10">
          <SectionHeader eyebrow="All-Inclusive" title="Curated Travel Packages" />
          <Link to="/packages" className="text-gold-500 text-sm font-semibold hover:text-gold-400 transition-colors">View All →</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {packages.slice(0, 6).map((pkg, i) => (
            <motion.div key={pkg._id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link to={`/packages/${pkg._id}`} className="card card-hover block group overflow-hidden rounded-2xl">
                <div className="relative h-48 overflow-hidden">
                  <img src={pkg.coverImage} alt={pkg.title} className="w-full h-full object-cover img-zoom" loading="lazy" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    {pkg.tag && <Badge label={pkg.tag} variant="gold" />}
                    {pkg.oldPrice && <Badge label={`Save ${Math.round(((pkg.oldPrice - pkg.price) / pkg.oldPrice) * 100)}%`} variant="red" />}
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge label={pkg.destination} variant="navy" />
                    <span className="text-navy-400 text-xs">{pkg.duration}</span>
                  </div>
                  <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 text-lg mb-1 line-clamp-1">{pkg.title}</h3>
                  <p className="text-navy-500 text-sm line-clamp-2 mb-3">{pkg.shortDescription || pkg.includes.slice(0, 2).join(' • ')}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      {pkg.oldPrice && <span className="text-navy-400 text-xs line-through mr-1">₹{pkg.oldPrice.toLocaleString()}</span>}
                      <span className="text-gold-500 font-bold">₹{pkg.price.toLocaleString()}</span>
                      <span className="text-navy-400 text-xs">/person</span>
                    </div>
                    <StarRating rating={pkg.rating} size="sm" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── GUIDES ──────────────────────────────────────────────────────────────────
function GuidesSection() {
  return (
    <section className="section-wrapper">
      <div className="container-custom">
        <SectionHeader eyebrow="Local Expertise" title="Meet Your Expert Guides" subtitle="Our verified local guides offer authentic, immersive experiences crafted from deep cultural knowledge." centered />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
          {guides.map((g, i) => (
            <motion.div key={g._id} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <Link to={`/guides/${g._id}`} className="card card-hover block text-center p-5 group">
                <div className="relative w-16 h-16 mx-auto mb-3">
                  <img src={g.photo} alt={g.name} className="w-16 h-16 rounded-full object-cover border-2 border-cream-300 dark:border-navy-600 group-hover:border-gold-400 transition-colors" loading="lazy" />
                  {g.verified && <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-gold-400 rounded-full flex items-center justify-center text-[10px]">✓</span>}
                </div>
                <p className="font-semibold text-navy-900 dark:text-cream-200 text-sm">{g.name}</p>
                <p className="text-navy-400 text-xs mt-0.5">{g.city}, {g.country}</p>
                <div className="flex justify-center mt-2">
                  <StarRating rating={g.rating} size="sm" />
                </div>
                <p className="text-gold-500 text-xs font-semibold mt-1">From ${g.pricePerDay}/day</p>
              </Link>
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link to="/guides" className="btn-secondary inline-block">Browse All Guides</Link>
        </div>
      </div>
    </section>
  )
}

// ─── AI PLANNER CTA ──────────────────────────────────────────────────────────
function AIPlannerCTA() {
  const navigate = useNavigate()
  return (
    <section className="section-wrapper bg-navy-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gold-400/10 via-transparent to-transparent" />
      <div className="container-custom relative z-10 text-center max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-4">Powered by AI</p>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-cream-100 mb-6">
            Let AI Plan Your<br />Perfect Itinerary
          </h2>
          <p className="text-navy-400 text-lg mb-8 max-w-xl mx-auto">
            Tell us your destination, dates & travel style. Our AI generates a personalized day-by-day itinerary in seconds — completely free.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 mb-10">
            {['🎯 Personalized to you', '📍 Local insights', '⚡ Generated instantly', '📄 Export as PDF'].map(f => (
              <span key={f} className="text-cream-300 text-sm flex items-center gap-2">{f}</span>
            ))}
          </div>
          <button onClick={() => navigate('/itinerary')} className="btn-primary text-base px-8 py-4 animate-pulse-gold">
            🗺 Start Planning for Free
          </button>
        </motion.div>
      </div>
    </section>
  )
}

// ─── HIDDEN GEMS ─────────────────────────────────────────────────────────────
function HiddenGemsSection() {
  const gems = getHiddenGems()
  return (
    <section className="section-wrapper bg-cream-50 dark:bg-navy-900">
      <div className="container-custom">
        <SectionHeader eyebrow="Off the Beaten Path" title="Secret Destinations Await" centered />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {gems.slice(0, 2).map((d, i) => (
            <motion.div key={d._id} initial={{ opacity: 0, x: i === 0 ? -30 : 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <Link to={`/destinations/${d.slug}`} className="block group relative rounded-3xl overflow-hidden h-80">
                <img src={d.images[0]} alt={d.name} className="w-full h-full object-cover img-zoom" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <Badge label="💎 Hidden Gem" variant="gold" />
                  <h3 className="font-playfair text-2xl font-bold text-cream-100 mt-3">{d.name}</h3>
                  <p className="text-cream-300 text-sm mt-1">{d.city}, {d.country}</p>
                  <p className="text-cream-400 text-xs mt-2 line-clamp-2">{d.shortDescription}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── TESTIMONIALS ────────────────────────────────────────────────────────────
const testimonials = [
  { name: 'Priya Sharma', location: 'Mumbai', text: 'ExploreWorld made planning my Bali trip effortless. The AI planner saved me hours!', avatar: 'https://i.pravatar.cc/80?img=5', rating: 5 },
  { name: 'James Wilson', location: 'London', text: 'Found a hidden gem in Tuscany that completely blew my mind. Would never have discovered it otherwise.', avatar: 'https://i.pravatar.cc/80?img=12', rating: 5 },
  { name: 'Yuki Nakamura', location: 'Tokyo', text: "The local guide I booked through ExploreWorld gave me an authentic Kyoto experience I'll treasure forever.", avatar: 'https://i.pravatar.cc/80?img=47', rating: 5 },
]

function TestimonialsSection() {
  return (
    <section className="section-wrapper">
      <div className="container-custom">
        <SectionHeader eyebrow="Real Stories" title="Travelers Love ExploreWorld" centered />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="card p-6 space-y-4">
              <StarRating rating={t.rating} size="md" />
              <p className="text-navy-700 dark:text-navy-300 text-sm leading-relaxed italic">"{t.text}"</p>
              <div className="flex items-center gap-3 pt-2 border-t border-cream-200 dark:border-navy-700">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" loading="lazy" />
                <div>
                  <p className="font-semibold text-navy-900 dark:text-cream-200 text-sm">{t.name}</p>
                  <p className="text-navy-400 text-xs">{t.location}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── MAIN HOME ────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <>
      <HeroSection />
      <StatsBar />
      <MoodSection />
      <FeaturedDestinations />
      <AIPlannerCTA />
      <MonumentsSection />
      <PackagesSection />
      <HiddenGemsSection />
      <GuidesSection />
      <TestimonialsSection />
    </>
  )
}
