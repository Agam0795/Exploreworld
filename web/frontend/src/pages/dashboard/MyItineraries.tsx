import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { removeItinerary, setCurrent } from '@store/slices/itinerarySlice'
import { Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'

export default function MyItineraries() {
  const dispatch = useAppDispatch()
  const { saved: savedItineraries } = useAppSelector(s => s.itinerary)
  const [expanded, setExpanded] = useState<string | null>(null)

  if (savedItineraries.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="font-playfair text-3xl font-bold text-navy-900 dark:text-cream-200">My Itineraries</h1>
        <div className="card p-16 text-center">
          <span className="text-6xl">🗺</span>
          <h3 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mt-5 mb-2">No saved itineraries</h3>
          <p className="text-navy-500 mb-6">Use the AI Trip Planner to generate and save personalised travel plans.</p>
          <Link to="/itinerary"><Button variant="primary">✨ Plan a Trip</Button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-3xl font-bold text-navy-900 dark:text-cream-200">My Itineraries</h1>
          <p className="text-navy-500 mt-1">{savedItineraries.length} saved trip plans</p>
        </div>
        <Link to="/itinerary"><Button variant="primary" size="sm">+ New Plan</Button></Link>
      </div>

      <div className="space-y-5">
        {savedItineraries.map((itin, i) => (
          <motion.div key={itin._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="card overflow-hidden">
            <div className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    {itin.isAIGenerated && <Badge label="AI Generated" variant="gold" />}
                    <Badge label={`${itin.duration} days`} variant="navy" />
                    <Badge label={String(itin.budget)} variant="navy" />
                  </div>
                  <h2 className="font-playfair font-bold text-navy-900 dark:text-cream-200 text-xl">{itin.title}</h2>
                    <p className="text-navy-500 text-sm mt-1">📍 {itin.destination} · 👥 {itin.travelers ?? 1} travelers{itin.mood ? ` · 🌟 ${itin.mood}` : ''}</p>
                  <p className="text-navy-400 text-xs mt-1">Created: {new Date(itin.createdAt || new Date().toISOString()).toLocaleDateString()}</p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <Link to="/itinerary" onClick={() => dispatch(setCurrent(itin))}>
                    <Button variant="secondary" size="sm">View Plan</Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => dispatch(removeItinerary(itin._id || ''))}>🗑 Delete</Button>
                </div>
              </div>

              {/* Budget summary */}
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[['🏨', 'Stay', itin.totalBudget?.accommodation ?? 0], ['🍽', 'Food', itin.totalBudget?.food ?? 0], ['🎯', 'Activities', itin.totalBudget?.activities ?? 0], ['💰', 'Total', itin.totalBudget?.total ?? itin.totalCost]].map(([emoji, label, val]) => (
                  <div key={String(label)} className="bg-cream-50 dark:bg-navy-800 rounded-xl p-2 text-center">
                    <p className="text-xs text-navy-400">{emoji} {label}</p>
                    <p className="font-bold text-xs text-navy-900 dark:text-cream-200">₹{((val as number) * 83).toLocaleString()}</p>
                  </div>
                ))}
              </div>

              <button onClick={() => setExpanded(expanded === itin._id ? null : (itin._id ?? null))} className="mt-3 text-xs text-gold-500 hover:text-gold-400 transition-colors">
                {expanded === itin._id ? '▲ Hide days' : `▼ Show ${itin.days.length} days`}
              </button>
            </div>

            {expanded === itin._id && (
              <div className="border-t border-cream-200 dark:border-navy-700 p-5 bg-cream-50 dark:bg-navy-800/40">
                <div className="space-y-2">
                  {itin.days.map(d => (
                    <div key={d.day} className="flex items-center gap-3 py-2 border-b border-cream-100 dark:border-navy-700 last:border-0">
                      <div className="w-12 h-12 rounded-xl bg-gold-400/10 border border-gold-300/40 flex flex-col items-center justify-center shrink-0">
                        <span className="text-gold-500 font-bold text-sm">D{d.day}</span>
                      </div>
                      <div>
                        <p className="font-medium text-navy-800 dark:text-cream-200 text-sm">{d.title}</p>
                          <p className="text-xs text-navy-400">{(d.activities?.length ?? 0)} activities{d.date ? ` · ${d.date}` : ''}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
