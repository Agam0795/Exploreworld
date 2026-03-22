import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import type { ReactNode, ButtonHTMLAttributes } from 'react'

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onAnimationStart'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
  fullWidth?: boolean
}

export function Button({ variant = 'primary', size = 'md', loading, icon, iconRight, fullWidth, children, className, disabled, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold tracking-wide transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed select-none'
  const variants = {
    primary: 'bg-gold-400 text-navy-900 hover:bg-gold-300 shadow-gold hover:shadow-gold-lg rounded-xl',
    secondary: 'border-2 border-navy-900 dark:border-cream-200 text-navy-900 dark:text-cream-200 hover:bg-gold-400 hover:border-gold-400 hover:text-navy-900 rounded-xl',
    ghost: 'text-navy-700 dark:text-cream-300 hover:bg-navy-900/10 dark:hover:bg-white/10 rounded-lg',
    danger: 'bg-red-600 text-white hover:bg-red-700 rounded-xl',
    outline: 'border border-cream-400 dark:border-navy-600 text-navy-700 dark:text-cream-300 hover:border-gold-400 hover:text-gold-400 rounded-xl',
  }
  const sizes = { sm: 'px-4 py-2 text-sm', md: 'px-6 py-3 text-sm', lg: 'px-8 py-4 text-base' }

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={clsx(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : icon}
      {children}
      {iconRight && !loading && iconRight}
    </motion.button>
  )
}
