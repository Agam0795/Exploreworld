/**
 * SelectionBar — sticky bottom bar shown when user has selected ≥1 item across any page.
 * Displays selected count, total price, and "Book Now" CTA.
 */
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { clearSelection, selectTotal } from '@store/slices/selectionSlice'

const TYPE_ICONS: Record<string, string> = {
  monument: '🏛',
  hotel: '🏨',
  transport: '🚗',
  guide: '🧭',
  destination: '🗺',
}

export default function SelectionBar() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const items = useAppSelector(s => s.selection.items)
  const total = selectTotal(items)

  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-3xl"
        >
          <div className="bg-navy-950 dark:bg-navy-900 rounded-2xl shadow-2xl border border-navy-800 px-5 py-4 flex items-center gap-4">
            {/* Icons preview */}
            <div className="flex -space-x-2 shrink-0">
              {[...new Set(items.map(i => i.type))].slice(0, 4).map(type => (
                <div key={type} className="w-9 h-9 rounded-full bg-navy-800 border-2 border-navy-950 flex items-center justify-center text-base">
                  {TYPE_ICONS[type] ?? '📌'}
                </div>
              ))}
              {items.length > 4 && (
                <div className="w-9 h-9 rounded-full bg-navy-700 border-2 border-navy-950 flex items-center justify-center text-xs text-cream-300 font-bold">
                  +{items.length - 4}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-cream-100 font-semibold text-sm">
                {items.length} item{items.length !== 1 ? 's' : ''} selected
              </p>
              <p className="text-navy-400 text-xs truncate">
                {items.map(i => i.name).join(', ')}
              </p>
            </div>

            {/* Total */}
            <div className="text-right shrink-0">
              <p className="text-gold-400 font-bold text-lg">₹{total.toLocaleString()}</p>
              <p className="text-navy-500 text-[10px]">est. total</p>
            </div>

            {/* Clear */}
            <button
              onClick={() => dispatch(clearSelection())}
              className="shrink-0 text-navy-500 hover:text-navy-300 transition-colors p-1"
              aria-label="Clear selection"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* CTA */}
            <button
              onClick={() => navigate('/book/selection')}
              className="shrink-0 bg-gold-400 hover:bg-gold-300 text-navy-950 font-bold px-5 py-2.5 rounded-xl text-sm transition-all active:scale-95 shadow-lg shadow-gold-400/20"
            >
              Book Now →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
