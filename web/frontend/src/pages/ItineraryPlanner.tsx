import { useState, useCallback, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { saveItinerary, setCurrent, setGenerating, setGenerationStep, updateItinerary } from '@store/slices/itinerarySlice'
import { destinations } from '@data/destinations'
import { hotels } from '@data/hotels'
import { Spinner, Badge, SectionHeader } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import BookingDrawer from '@components/ui/BookingDrawer'
import type { Itinerary, ItineraryDay, Activity, WishlistItem, Monument } from '@types/index'

const MOODS = ['🏔 Adventure', '🏖 Beach & Relaxation', '🏛 Cultural Heritage', '🍽 Food & Culinary', '💑 Romantic', '🌿 Nature & Wildlife', '🧘 Wellness & Spiritual', '⚪ None']
const BUDGETS = [{ key: 'budget', label: 'Budget', sub: 'Under $500/person' }, { key: 'mid-range', label: 'Mid-Range', sub: '$500–$1500/person' }, { key: 'luxury', label: 'Luxury', sub: '$1500+/person' }]
const PACES = [{ key: 'relaxed', label: '🌅 Relaxed', sub: '2-3 activities/day' }, { key: 'moderate', label: '⚡ Moderate', sub: '4-5 activities/day' }, { key: 'intensive', label: '🚀 Intensive', sub: '6+ activities/day' }]
const ACTIVITY_CATEGORIES = ['sightseeing', 'food', 'experience', 'photography', 'adventure', 'cultural', 'relaxation', 'shopping']

function generateMockItinerary(
  params: { destination: string; days: number; mood: string; budget: string; travelers: number; pace: string },
  includedSaved: WishlistItem[] = []
): Itinerary {
  const dest = destinations.find(d => d.name.toLowerCase().includes(params.destination.toLowerCase())) || destinations[0]
  const activitiesPool: Activity[] = [
    { time: '09:00', name: 'Morning market walk', description: `Explore the vibrant local markets of ${dest.city}`, duration: '2 hours', cost: 0, category: 'experience', tips: 'Go early for the best produce and fewer crowds' },
    { time: '12:00', name: 'Traditional Lunch', description: 'Authentic local cuisine at a heritage restaurant', duration: '1.5 hours', cost: 1200, category: 'food', tips: 'Try the local specialties' },
    { time: '14:30', name: `Visit ${dest.activities?.[0] || 'Main Attraction'}`, description: `Explore ${dest.country}'s iconic landmark`, duration: '2 hours', cost: 1700, category: 'sightseeing' },
    { time: '17:00', name: 'Sunset Photography Spot', description: 'Capture the golden hour at a scenic viewpoint', duration: '1 hour', cost: 0, category: 'photography' },
    { time: '19:30', name: 'Rooftop Dinner', description: 'Dinner with panoramic city views', duration: '2 hours', cost: 4200, category: 'food' },
  ]
  const actCount = params.pace === 'relaxed' ? 2 : params.pace === 'intensive' ? 5 : 3
  const nearbyHotels = hotels.filter(h => h.city?.toLowerCase() === dest?.city?.toLowerCase())
  
  const savedHotels = includedSaved.filter(w => w.type === 'hotel').map(w => w.item.name)
  const defaultHotel = savedHotels[0] || nearbyHotels[0]?.name || dest.city

  const savedMonuments = includedSaved.filter(w => w.type === 'monument').map((w, i) => {
    const M = w.item as Monument
    return {
      time: i === 0 ? '10:00' : '14:00',
      name: `Visit ${M.name}`,
      description: `Explore this amazing saved monument from your wishlist`,
      duration: M.visitDuration || '2 hours',
      cost: M.entryFees?.[0]?.price ? Math.round(M.entryFees[0].price * 83) : 500,
      category: 'sightseeing',
      tips: 'Pre-selected from your wishlist!'
    } as Activity
  })

  const days: ItineraryDay[] = Array.from({ length: params.days }, (_, i) => {
    const dayActs = activitiesPool.slice(0, actCount + (i % 2))
    // Inject saved monuments (distribute evenly among early days)
    if (savedMonuments[i]) dayActs.unshift(savedMonuments[i])
    
    return {
      day: i + 1,
      date: new Date(Date.now() + i * 86400000).toISOString().split('T')[0],
      title: i === 0 ? `Arrival & First Impressions of ${dest.city}` : i === params.days - 1 ? 'Final Day & Fond Farewell' : `Day ${i + 1}: ${dest.activities?.[i % (dest.activities?.length || 3)] || 'Exploration'}`,
      description: `A well-crafted day exploring the best of ${dest.name}`,
      activities: dayActs,
      accommodation: defaultHotel,
      meals: ['Breakfast at hotel', 'Lunch at local restaurant', 'Dinner at rooftop bar'],
      transport: i === 0 ? 'Airport transfer, hotel check-in' : 'Local transport & walking',
      budget: { accommodation: 12500, food: 5000, activities: 3300, transport: 1700 },
      notes: i % 2 === 0 ? 'Stay hydrated and wear comfortable shoes' : 'Carry a light jacket for evenings',
      totalCost: 22500,
    }
  })

  return {
    _id: 'itin-' + Date.now(),
    title: `${params.days}-Day ${params.mood.split(' ').pop()} Trip to ${dest.name}`,
    destination: dest.name,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + params.days * 86400000).toISOString().split('T')[0],
    duration: params.days,
    travelers: params.travelers,
    mood: params.mood,
    budget: params.budget,
    budgetCurrency: 'INR',
    interests: [],
    groupType: params.travelers === 1 ? 'Solo' : params.travelers === 2 ? 'Couple' : 'Friends',
    pace: params.pace,
    days,
    totalCost: 22500 * params.days,
    totalBudget: { accommodation: 12500 * params.days, food: 5000 * params.days, activities: 3300 * params.days, transport: 1700 * params.days, total: 22500 * params.days },
    highlights: dest.activities?.slice(0, 5) || [],
    tips: ['Enjoy every moment!'],
    packingList: ['Passport', 'Travel insurance', 'Comfortable shoes', 'Sunscreen', 'Camera', 'Local currency', 'Power adapter', 'First-aid kit'],
    emergencyContacts: { police: '100', medical: '108', tourist: '1800-111-363' },
    isAIGenerated: true,
    createdAt: new Date().toISOString(),
  }
}

const STEPS = ['Choosing destination...', 'Researching local attractions...', 'Planning activities by day...', 'Optimizing routes...', 'Adding local tips & tricks...', 'Finalizing your perfect itinerary!']

/** Tiny inline editable text component */
function Editable({
  value, onChange, as: Tag = 'span', className = '', placeholder = 'Click to edit...',
}: { value: string; onChange: (v: string) => void; as?: 'span' | 'p' | 'h2' | 'h3'; className?: string; placeholder?: string }) {
  const [editing, setEditing] = useState(false)
  if (editing) {
    return (
      <input
        autoFocus
        className={`bg-gold-400/10 border border-gold-400 rounded px-2 py-0.5 outline-none w-full text-navy-900 dark:text-cream-200 ${className}`}
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={() => setEditing(false)}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') setEditing(false) }}
      />
    )
  }
  return (
    <Tag
      className={`cursor-pointer hover:bg-gold-400/10 rounded px-1 -mx-1 transition-colors group ${className}`}
      onClick={() => setEditing(true)}
      title="Click to edit"
    >
      {value || <span className="text-navy-400 italic">{placeholder}</span>}
      <span className="opacity-0 group-hover:opacity-100 ml-1.5 text-gold-400 text-xs transition-opacity">✏️</span>
    </Tag>
  )
}

export default function ItineraryPlanner() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { current, saved: savedItineraries, generating: isGenerating, generationStep } = useAppSelector(s => s.itinerary)
  const wishlist = useAppSelector(s => s.wishlist.items)

  const [form, setForm] = useState({
    destination: params.get('destination') || '',
    days: 5,
    mood: MOODS[0],
    budget: 'mid-range',
    pace: 'moderate',
    travelers: 2,
    interests: [] as string[],
  })
  const [includedSaved, setIncludedSaved] = useState<string[]>([])
  const [activeDay, setActiveDay] = useState(0)
  const [showSaved, setShowSaved] = useState(false)
  const [bookingOpen, setBookingOpen] = useState(false)

  // Auto-select wishlist items that match URL params
  useEffect(() => {
    const mo = params.get('monument')
    const de = params.get('destination')
    if (mo || de) {
      const autoMatch = wishlist.filter(w =>
        (mo && w.item.name === mo) || (de && w.item.name === de)
      ).map(w => w.id)
      if (autoMatch.length > 0) {
        setIncludedSaved(prev => Array.from(new Set([...prev, ...autoMatch])))
      }
    }
  }, [params, wishlist])

  const handleGenerate = async () => {
    dispatch(setGenerating(true))
    for (let i = 0; i < STEPS.length; i++) {
      dispatch(setGenerationStep(i))
      await new Promise(r => setTimeout(r, 600 + Math.random() * 400))
    }
    const selectedWishlist = wishlist.filter(w => includedSaved.includes(w.id))
    const itin = generateMockItinerary({ destination: form.destination || 'Rajasthan', days: form.days, mood: form.mood, budget: form.budget, travelers: form.travelers, pace: form.pace }, selectedWishlist)
    dispatch(setCurrent(itin))
    dispatch(setGenerating(false))
    setActiveDay(0)
  }

  // ── Inline edit helpers ──────────────────────────────────────────────────────

  const updateField = useCallback((field: keyof Itinerary, value: unknown) => {
    if (!current) return
    dispatch(setCurrent({ ...current, [field]: value }))
  }, [current, dispatch])

  const updateDay = useCallback((dayIdx: number, patch: Partial<ItineraryDay>) => {
    if (!current) return
    const days = current.days.map((d, i) => i === dayIdx ? { ...d, ...patch } : d)
    dispatch(setCurrent({ ...current, days }))
  }, [current, dispatch])

  const updateActivity = useCallback((dayIdx: number, actIdx: number, patch: Partial<Activity>) => {
    if (!current) return
    const days = current.days.map((d, i) => {
      if (i !== dayIdx) return d
      return { ...d, activities: d.activities.map((a, j) => j === actIdx ? { ...a, ...patch } : a) }
    })
    dispatch(setCurrent({ ...current, days }))
  }, [current, dispatch])

  const addActivity = useCallback((dayIdx: number) => {
    if (!current) return
    const newAct: Activity = { time: '10:00', name: 'New Activity', description: '', duration: '1 hour', cost: 0, category: 'sightseeing' }
    const days = current.days.map((d, i) => i === dayIdx ? { ...d, activities: [...d.activities, newAct] } : d)
    dispatch(setCurrent({ ...current, days }))
  }, [current, dispatch])

  const deleteActivity = useCallback((dayIdx: number, actIdx: number) => {
    if (!current) return
    const days = current.days.map((d, i) =>
      i === dayIdx ? { ...d, activities: d.activities.filter((_, j) => j !== actIdx) } : d
    )
    dispatch(setCurrent({ ...current, days }))
  }, [current, dispatch])

  const addDay = useCallback(() => {
    if (!current) return
    const lastDay = current.days[current.days.length - 1]
    const newDay: ItineraryDay = {
      day: (lastDay?.day || 0) + 1,
      date: new Date(Date.now() + current.days.length * 86400000).toISOString().split('T')[0],
      title: `Day ${current.days.length + 1}: Free Exploration`,
      description: 'A flexible day to explore at your own pace',
      activities: [],
      accommodation: lastDay?.accommodation || '',
      meals: ['Breakfast', 'Lunch', 'Dinner'],
      transport: 'Local transport',
      budget: { accommodation: 12500, food: 5000, activities: 3300, transport: 1700 },
      notes: '',
      totalCost: 22500,
    }
    const days = [...current.days, newDay]
    dispatch(setCurrent({ ...current, days, duration: days.length }))
    setActiveDay(days.length - 1)
  }, [current, dispatch])

  const removeDay = useCallback((dayIdx: number) => {
    if (!current || current.days.length <= 1) return
    const days = current.days.filter((_, i) => i !== dayIdx).map((d, i) => ({ ...d, day: i + 1 }))
    dispatch(setCurrent({ ...current, days, duration: days.length }))
    setActiveDay(Math.min(dayIdx, days.length - 1))
  }, [current, dispatch])

  const updateBudgetField = useCallback((dayIdx: number, key: string, value: number) => {
    if (!current) return
    const days = current.days.map((d, i) =>
      i === dayIdx ? { ...d, budget: { ...d.budget, [key]: value } } : d
    )
    dispatch(setCurrent({ ...current, days }))
  }, [current, dispatch])

  // Nearby hotels for hotel picker
  const destHotels = current
    ? hotels.filter(h => h.city?.toLowerCase().includes(current.destination?.split(',')[0].toLowerCase() || ''))
    : []

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      {/* Header */}
      <div className="bg-navy-950 py-16 text-center">
        <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">Powered by AI</p>
        <h1 className="font-playfair text-4xl md:text-5xl font-bold text-cream-100 mb-4">AI Trip Planner</h1>
        <p className="text-navy-400 max-w-xl mx-auto">Tell us where you want to go and we'll craft a personalized day-by-day itinerary — fully editable</p>
      </div>

      <div className="container-custom py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ── Form panel ─────────────────────────────────────────────────────── */}
          <div className="lg:col-span-1">
            <div className="card p-6 space-y-5 sticky top-24">
              <h2 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200">Plan Your Trip</h2>

              <div>
                <label className="label">Destination</label>
                <input list="dest-list" className="input-field" placeholder="e.g. Bali, Rajasthan, Paris..." value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} />
                <datalist id="dest-list">{destinations.map(d => <option key={d._id} value={d.name} />)}</datalist>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Days</label>
                  <input type="number" min="1" max="60" className="input-field" value={form.days || ''} onChange={e => setForm(f => ({ ...f, days: Math.max(1, Number(e.target.value)) }))} />
                </div>
                <div>
                  <label className="label">Travelers</label>
                  <input type="number" min="1" max="100" className="input-field" value={form.travelers || ''} onChange={e => setForm(f => ({ ...f, travelers: Math.max(1, Number(e.target.value)) }))} />
                </div>
              </div>

              <div>
                <label className="label">Travel Mood</label>
                <div className="grid grid-cols-1 gap-2">
                  {MOODS.map(m => (
                    <button key={m} onClick={() => setForm(f => ({ ...f, mood: m }))} className={`text-left px-3 py-2.5 rounded-xl text-sm transition-all border ${form.mood === m ? 'border-gold-400 bg-gold-400/10 text-gold-500 font-medium' : 'border-cream-300 dark:border-navy-700 text-navy-600 dark:text-navy-400 hover:border-gold-300'}`}>{m}</button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Budget</label>
                <div className="grid grid-cols-3 gap-2">
                  {BUDGETS.map(b => (
                    <button key={b.key} onClick={() => setForm(f => ({ ...f, budget: b.key }))} className={`p-3 rounded-xl text-center border transition-all ${form.budget === b.key ? 'border-gold-400 bg-gold-400/10' : 'border-cream-300 dark:border-navy-700 hover:border-gold-300'}`}>
                      <p className={`text-sm font-semibold ${form.budget === b.key ? 'text-gold-500' : 'text-navy-700 dark:text-cream-300'}`}>{b.label}</p>
                      <p className="text-navy-400 text-[10px] mt-0.5">{b.sub}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Pace</label>
                <div className="grid grid-cols-3 gap-2">
                  {PACES.map(p => (
                    <button key={p.key} onClick={() => setForm(f => ({ ...f, pace: p.key }))} className={`p-3 rounded-xl text-center border transition-all ${form.pace === p.key ? 'border-gold-400 bg-gold-400/10' : 'border-cream-300 dark:border-navy-700 hover:border-gold-300'}`}>
                      <p className={`text-xs font-semibold ${form.pace === p.key ? 'text-gold-500' : 'text-navy-700 dark:text-cream-300'}`}>{p.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              {wishlist.length > 0 && (
                <div className="pt-4 border-t border-cream-200 dark:border-navy-700">
                  <label className="label flex items-center gap-2">
                    <span className="text-gold-500">❤️</span> Include Saved Items
                  </label>
                  <p className="text-xs text-navy-400 mb-3">We will automatically add these to your custom itinerary.</p>
                  <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-2 scrollbar-hide">
                    {wishlist.map(w => {
                      const isSelected = includedSaved.includes(w.id)
                      return (
                        <label key={w.id} className={`flex items-start gap-3 p-2.5 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-gold-400 bg-gold-400/5' : 'border-cream-300 dark:border-navy-700 hover:border-gold-300'}`}>
                          <input type="checkbox" checked={isSelected} onChange={(e) => {
                            if(e.target.checked) setIncludedSaved(p => [...p, w.id])
                            else setIncludedSaved(p => p.filter(id => id !== w.id))
                          }} className="mt-0.5 rounded border-cream-400 text-gold-500 focus:ring-gold-500" />
                          <div>
                            <p className={`text-sm font-semibold ${isSelected ? 'text-gold-500' : 'text-navy-700 dark:text-cream-200'}`}>{w.item.name}</p>
                            <p className="text-[10px] text-navy-400 capitalize inline-block px-1.5 py-0.5 bg-navy-100 dark:bg-navy-800 rounded mt-1">{w.type}</p>
                          </div>
                        </label>
                      )
                    })}
                  </div>
                </div>
              )}

              <Button variant="primary" fullWidth loading={isGenerating} onClick={handleGenerate} size="lg">
                {isGenerating ? 'Generating...' : '✨ Generate Itinerary'}
              </Button>

              {savedItineraries.length > 0 && (
                <button onClick={() => setShowSaved(v => !v)} className="text-center w-full text-gold-500 text-sm hover:text-gold-400 transition-colors">
                  📚 My Saved Itineraries ({savedItineraries.length})
                </button>
              )}
            </div>
          </div>

          {/* ── Result panel ───────────────────────────────────────────────────── */}
          <div className="lg:col-span-2">
            {/* Generating animation */}
            <AnimatePresence>
              {isGenerating && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="card p-12 text-center">
                  <Spinner size="lg" className="mx-auto mb-6" />
                  <h3 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mb-2">AI is crafting your trip...</h3>
                  <p className="text-gold-400 font-medium">{STEPS[generationStep] || STEPS[0]}</p>
                  <div className="flex justify-center gap-1 mt-6">
                    {STEPS.map((_, i) => (
                      <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i <= generationStep ? 'bg-gold-400 w-8' : 'bg-cream-300 dark:bg-navy-700 w-4'}`} />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Itinerary result (editable) ──────────────────────────────────── */}
            {!isGenerating && current && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                {/* Edit hint banner */}
                <div className="flex items-center gap-2 px-4 py-2.5 bg-gold-400/10 border border-gold-400/30 rounded-xl text-sm text-gold-600 dark:text-gold-400">
                  <span>✏️</span>
                  <span>Click on any text to edit it directly. Use the controls below to add or remove days and activities.</span>
                </div>

                {/* ── Header card ─────────────────────────────────────────────── */}
                <div className="card p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge label="AI Generated" variant="gold" />
                        <Badge label={`${current.duration} Days`} variant="navy" />
                      </div>
                      <Editable
                        as="h2"
                        value={current.title}
                        onChange={v => updateField('title', v)}
                        className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200"
                      />
                      <p className="text-navy-500 text-sm mt-1">📍 {current.destination} · 👥 {current.travelers} travelers · 💰 {current.budget}</p>
                    </div>
                    <div className="flex gap-2 shrink-0 flex-wrap justify-end">
                      <Button variant="secondary" size="sm" onClick={() => dispatch(saveItinerary(current))}>📚 Save</Button>
                      <Button variant="primary" size="sm" onClick={() => setBookingOpen(true)}>✈️ Book This Trip</Button>
                    </div>
                  </div>

                  {/* Budget summary */}
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: '🏨 Stay', key: 'accommodation', val: current.totalBudget.accommodation },
                      { label: '🍽 Food', key: 'food', val: current.totalBudget.food },
                      { label: '🎯 Activities', key: 'activities', val: current.totalBudget.activities },
                      { label: '🚗 Transport', key: 'transport', val: current.totalBudget.transport },
                    ].map(b => (
                      <div key={b.label} className="bg-cream-100 dark:bg-navy-800 rounded-xl p-3 text-center">
                        <p className="text-xs text-navy-400">{b.label}</p>
                        <p className="font-bold text-navy-900 dark:text-cream-200 mt-0.5">₹{b.val.toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── Day tabs strip ───────────────────────────────────────────── */}
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide items-center">
                  {current.days.map((d, i) => (
                    <div key={i} className="relative shrink-0 group">
                      <button
                        onClick={() => setActiveDay(i)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all pr-8 ${activeDay === i ? 'bg-gold-400 text-navy-950' : 'bg-cream-200 dark:bg-navy-800 text-navy-600 dark:text-navy-400 hover:bg-cream-300'}`}
                      >
                        Day {d.day}
                      </button>
                      {/* Remove day button */}
                      {current.days.length > 1 && (
                        <button
                          onClick={() => removeDay(i)}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-red-500/20 text-red-400 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/30"
                          title="Remove this day"
                        >×</button>
                      )}
                    </div>
                  ))}
                  {/* Add day */}
                  <button
                    onClick={addDay}
                    className="shrink-0 px-4 py-2.5 rounded-xl text-sm font-medium bg-cream-200 dark:bg-navy-800 text-gold-500 border-2 border-dashed border-gold-300 dark:border-gold-400/30 hover:bg-cream-300 dark:hover:bg-navy-700 transition-all"
                  >
                    ➕ Add Day
                  </button>
                </div>

                {/* ── Active day card (inline editable) ───────────────────────── */}
                {current.days[activeDay] && (
                  <motion.div key={activeDay} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card p-6 space-y-5">
                    {/* Day header */}
                    <div>
                      <Editable
                        as="h3"
                        value={current.days[activeDay].title}
                        onChange={v => updateDay(activeDay, { title: v })}
                        className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200"
                      />
                      <Editable
                        as="p"
                        value={current.days[activeDay].description}
                        onChange={v => updateDay(activeDay, { description: v })}
                        className="text-navy-500 text-sm mt-1"
                      />

                      {/* Hotel + Transport inline selects */}
                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <div>
                          <label className="text-[11px] text-navy-400 uppercase tracking-wider font-semibold block mb-1">🏨 Hotel</label>
                          {destHotels.length > 0 ? (
                            <select
                              className="select-field text-sm"
                              value={current.days[activeDay].accommodation}
                              onChange={e => updateDay(activeDay, { accommodation: e.target.value })}
                            >
                              {destHotels.map(h => <option key={h._id} value={h.name}>{h.name}</option>)}
                              <option value={current.days[activeDay].accommodation}>{current.days[activeDay].accommodation}</option>
                            </select>
                          ) : (
                            <Editable
                              value={current.days[activeDay].accommodation}
                              onChange={v => updateDay(activeDay, { accommodation: v })}
                              className="text-sm text-navy-700 dark:text-cream-300"
                            />
                          )}
                        </div>
                        <div>
                          <label className="text-[11px] text-navy-400 uppercase tracking-wider font-semibold block mb-1">🚗 Transport</label>
                          <Editable
                            value={current.days[activeDay].transport}
                            onChange={v => updateDay(activeDay, { transport: v })}
                            className="text-sm text-navy-700 dark:text-cream-300"
                          />
                        </div>
                      </div>
                    </div>

                    {/* ── Activities ─────────────────────────────────────────── */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <p className="font-semibold text-navy-900 dark:text-cream-200 text-sm">Activities</p>
                        <button
                          onClick={() => addActivity(activeDay)}
                          className="text-xs text-gold-500 hover:text-gold-400 transition-colors font-medium flex items-center gap-1"
                        >
                          ➕ Add Activity
                        </button>
                      </div>

                      <div className="space-y-3">
                        {current.days[activeDay].activities.map((act, j) => (
                          <div key={j} className="flex gap-4 p-4 bg-cream-50 dark:bg-navy-800 rounded-xl group/act relative">
                            {/* Delete activity */}
                            <button
                              onClick={() => deleteActivity(activeDay, j)}
                              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-500/10 text-red-400 text-xs flex items-center justify-center opacity-0 group-hover/act:opacity-100 transition-opacity hover:bg-red-500/20"
                              title="Remove activity"
                            >×</button>

                            <div className="shrink-0 text-center min-w-[52px]">
                              <input
                                type="time"
                                value={act.time}
                                onChange={e => updateActivity(activeDay, j, { time: e.target.value })}
                                className="text-gold-500 font-bold text-sm bg-transparent border border-cream-300 dark:border-navy-600 rounded px-1 py-0.5 w-full text-center"
                              />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <Editable
                                  value={act.name}
                                  onChange={v => updateActivity(activeDay, j, { name: v })}
                                  className="font-semibold text-navy-900 dark:text-cream-200 text-sm"
                                />
                                <select
                                  value={act.category}
                                  onChange={e => updateActivity(activeDay, j, { category: e.target.value })}
                                  className="text-xs bg-navy-100 dark:bg-navy-700 text-navy-600 dark:text-navy-300 border border-cream-300 dark:border-navy-600 rounded-full px-2 py-0.5"
                                >
                                  {ACTIVITY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                              </div>
                              <Editable
                                as="p"
                                value={act.description || ''}
                                onChange={v => updateActivity(activeDay, j, { description: v })}
                                className="text-navy-500 text-xs"
                                placeholder="Add description..."
                              />
                              <div className="flex items-center gap-4 mt-2">
                                <div className="flex items-center gap-1 text-xs text-navy-400">
                                  <span>⏱</span>
                                  <input
                                    value={act.duration}
                                    onChange={e => updateActivity(activeDay, j, { duration: e.target.value })}
                                    className="bg-transparent border-b border-cream-300 dark:border-navy-600 outline-none w-20 text-navy-500"
                                  />
                                </div>
                                <div className="flex items-center gap-1 text-xs text-navy-400">
                                  <span>₹</span>
                                  <input
                                    type="number"
                                    value={act.cost}
                                    min={0}
                                    onChange={e => updateActivity(activeDay, j, { cost: Number(e.target.value) })}
                                    className="bg-transparent border-b border-cream-300 dark:border-navy-600 outline-none w-20 text-navy-500"
                                  />
                                </div>
                              </div>
                              <Editable
                                as="p"
                                value={act.tips || ''}
                                onChange={v => updateActivity(activeDay, j, { tips: v })}
                                className="mt-1.5 text-xs text-gold-500 italic"
                                placeholder="Add tip..."
                              />
                            </div>
                          </div>
                        ))}

                        {current.days[activeDay].activities.length === 0 && (
                          <div className="text-center py-6 text-navy-400 border-2 border-dashed border-cream-300 dark:border-navy-700 rounded-xl">
                            <p className="text-sm">No activities yet.</p>
                            <button onClick={() => addActivity(activeDay)} className="text-gold-500 text-sm mt-1 hover:text-gold-400 transition-colors">➕ Add first activity</button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* ── Day budget (editable inputs) ─────────────────────────── */}
                    <div className="bg-cream-100 dark:bg-navy-800 rounded-xl p-4">
                      <p className="text-sm font-semibold text-navy-900 dark:text-cream-200 mb-3">Day Budget (₹)</p>
                      <div className="grid grid-cols-4 gap-3 text-xs">
                        {Object.entries(current.days[activeDay].budget).map(([k, v]) => (
                          <div key={k} className="text-center">
                            <p className="text-navy-400 capitalize mb-1">{k}</p>
                            <input
                              type="number"
                              value={v}
                              min={0}
                              onChange={e => updateBudgetField(activeDay, k, Number(e.target.value))}
                              className="w-full text-center font-bold text-navy-700 dark:text-cream-300 bg-transparent border border-cream-300 dark:border-navy-600 rounded-lg px-1 py-1 text-sm outline-none focus:border-gold-400"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ── Day notes ────────────────────────────────────────────── */}
                    <div>
                      <label className="text-[11px] text-navy-400 uppercase tracking-wider font-semibold block mb-1">💡 Day Notes</label>
                      <textarea
                        className="input-field resize-none text-sm"
                        rows={2}
                        value={current.days[activeDay].notes || ''}
                        onChange={e => updateDay(activeDay, { notes: e.target.value })}
                        placeholder="Any notes, reminders, or tips for this day..."
                      />
                    </div>
                  </motion.div>
                )}

                {/* ── Packing list ─────────────────────────────────────────────── */}
                <div className="card p-5">
                  <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-3">🎒 Packing List</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {current.packingList.map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-navy-600 dark:text-navy-300">
                        <input type="checkbox" className="rounded border-cream-400" defaultChecked={false} />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── Book CTA strip ───────────────────────────────────────────── */}
                <div className="card p-5 flex items-center justify-between gap-4 border-2 border-gold-400/40 bg-gold-400/5">
                  <div>
                    <p className="font-playfair font-bold text-navy-900 dark:text-cream-200">Ready to make it real?</p>
                    <p className="text-navy-400 text-sm mt-0.5">Total estimate: <span className="text-gold-500 font-bold">₹{current.totalCost?.toLocaleString()}</span> for {current.travelers} traveler{current.travelers !== 1 ? 's' : ''}</p>
                  </div>
                  <Button variant="primary" size="lg" onClick={() => setBookingOpen(true)}>
                    ✈️ Book This Trip
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Empty state */}
            {!isGenerating && !current && (
              <div className="card p-16 text-center">
                <span className="text-7xl">🗺</span>
                <h3 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mt-6 mb-3">Ready to Plan Your Adventure?</h3>
                <p className="text-navy-400 mb-6 max-w-md mx-auto">Fill in your travel preferences on the left and let our AI create a personalized day-by-day itinerary — completely editable and bookable.</p>
                <div className="flex justify-center flex-wrap gap-4 text-sm text-navy-500">
                  {['🎯 Personalized', '📍 Day-by-Day', '✏️ Fully Editable', '✈️ Book Directly', '💰 Budget Tracking'].map(f => <span key={f}>{f}</span>)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking drawer */}
      {current && (
        <BookingDrawer
          itinerary={current}
          open={bookingOpen}
          onClose={() => setBookingOpen(false)}
        />
      )}
    </div>
  )
}
