import { clsx } from 'clsx'

interface StarRatingProps {
  rating: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  showCount?: boolean
  count?: number
  interactive?: boolean
  onChange?: (r: number) => void
}

export function StarRating({ rating, max = 5, size = 'md', showCount, count, interactive, onChange }: StarRatingProps) {
  const sizes = { sm: 'w-3 h-3', md: 'w-4 h-4', lg: 'w-5 h-5' }
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.floor(rating)
        const partial = !filled && i < rating
        return (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(i + 1)}
            className={clsx('transition-transform', interactive && 'hover:scale-125 cursor-pointer', !interactive && 'cursor-default')}
          >
            <svg className={clsx(sizes[size], filled || partial ? 'text-gold-400' : 'text-cream-400 dark:text-navy-600')} viewBox="0 0 24 24">
              {partial ? (
                <>
                  <defs>
                    <linearGradient id={`star-partial-${i}`} x1="0" x2="1" y1="0" y2="0">
                      <stop offset={`${(rating - Math.floor(rating)) * 100}%`} stopColor="currentColor" />
                      <stop offset={`${(rating - Math.floor(rating)) * 100}%`} stopColor="transparent" />
                    </linearGradient>
                  </defs>
                  <path fill={`url(#star-partial-${i})`} d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  <path fill="none" stroke="currentColor" strokeWidth="1.5" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </>
              ) : (
                <path fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={filled ? 0 : 1.5} d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              )}
            </svg>
          </button>
        )
      })}
      {showCount && count !== undefined && (
        <span className="text-xs text-navy-500 dark:text-navy-400 ml-1">({count.toLocaleString()})</span>
      )}
      {showCount && count === undefined && (
        <span className="text-sm font-semibold text-navy-700 dark:text-cream-300 ml-1">{rating.toFixed(1)}</span>
      )}
    </div>
  )
}

// Badge component
interface BadgeProps { label: string; variant?: 'gold' | 'navy' | 'green' | 'red' | 'yellow' | 'purple'; icon?: string }
export function Badge({ label, variant = 'gold', icon }: BadgeProps) {
  const variants = {
    gold: 'bg-gold-50 text-gold-600 dark:bg-gold-400/20 dark:text-gold-300 border border-gold-200 dark:border-gold-400/30',
    navy: 'bg-navy-100 text-navy-700 dark:bg-navy-700 dark:text-cream-200',
    green: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    red: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    yellow: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    purple: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  }
  return (
    <span className={clsx('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold', variants[variant])}>
      {icon && <span>{icon}</span>}{label}
    </span>
  )
}

// Skeleton loader
export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse bg-cream-300 dark:bg-navy-700 rounded-xl', className)} />
}

// Avatar
interface AvatarProps { src?: string; name?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }
export function Avatar({ src, name, size = 'md' }: AvatarProps) {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-base', xl: 'w-20 h-20 text-lg' }
  const initials = name?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || '?'
  return src ? (
    <img src={src} alt={name || 'User'} className={clsx(sizes[size], 'rounded-full object-cover border-2 border-cream-300 dark:border-navy-600')} />
  ) : (
    <div className={clsx(sizes[size], 'rounded-full bg-gradient-gold flex items-center justify-center font-bold text-navy-900 select-none')}>{initials}</div>
  )
}

// Chip
export function Chip({ label, onRemove }: { label: string; onRemove?: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-cream-300 text-navy-700 dark:bg-navy-700 dark:text-cream-300">
      {label}
      {onRemove && (
        <button onClick={onRemove} className="ml-0.5 hover:text-red-500 transition-colors">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      )}
    </span>
  )
}

// Spinner
export function Spinner({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }
  return (
    <svg className={clsx('animate-spin text-gold-400', sizes[size], className)} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

// Section header
export function SectionHeader({ eyebrow, title, subtitle, centered }: { eyebrow?: string; title: string; subtitle?: string; centered?: boolean }) {
  return (
    <div className={clsx('mb-10 md:mb-14', centered && 'text-center')}>
      {eyebrow && <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">{eyebrow}</p>}
      <h2 className="font-playfair text-3xl md:text-4xl lg:text-5xl font-bold text-navy-900 dark:text-cream-200">{title}</h2>
      {subtitle && <p className="mt-4 text-base md:text-lg text-navy-600 dark:text-navy-400 font-sans max-w-2xl">{centered && 'mx-auto '}{subtitle}</p>}
      <div className={clsx('w-16 h-1 rounded-full bg-gradient-gold mt-4', centered && 'mx-auto')} />
    </div>
  )
}
