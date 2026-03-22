/**
 * SelectableCard — wraps any card with a checkbox overlay for à-la-carte booking.
 * The checkbox appears top-left; when selected, a gold border highlights the card.
 */
import { motion } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { toggleItem, isSelected, type SelectedItem, type SelectionType } from '@store/slices/selectionSlice'

interface SelectableCardProps {
  item: Omit<SelectedItem, 'quantity'>
  children: React.ReactNode
  className?: string
}

export default function SelectableCard({ item, children, className = '' }: SelectableCardProps) {
  const dispatch = useAppDispatch()
  const selectedItems = useAppSelector(s => s.selection.items)
  const checked = isSelected(selectedItems, item.id, item.type)

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dispatch(toggleItem(item))
  }

  return (
    <div className={`relative ${className}`}>
      {/* Glowing selected border */}
      {checked && (
        <motion.div
          layoutId={`sel-border-${item.id}`}
          className="absolute inset-0 rounded-2xl ring-2 ring-gold-400 pointer-events-none z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />
      )}

      {/* Checkbox button */}
      <button
        onClick={handleToggle}
        className={`absolute top-3 left-3 z-20 w-7 h-7 rounded-lg flex items-center justify-center shadow-lg transition-all duration-200 ${
          checked
            ? 'bg-gold-400 border-2 border-gold-400'
            : 'bg-white/90 dark:bg-navy-900/90 border-2 border-cream-300 dark:border-navy-600 hover:border-gold-300'
        }`}
        aria-label={checked ? `Remove ${item.name}` : `Select ${item.name}`}
      >
        {checked ? (
          <svg className="w-4 h-4 text-navy-950" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-3.5 h-3.5 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        )}
      </button>

      {children}
    </div>
  )
}
