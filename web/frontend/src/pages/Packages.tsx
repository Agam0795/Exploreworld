import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { packages, exchangeRates } from '@data/packages'
import { StarRating, Badge } from '@components/ui/index'
import { useAppSelector } from '@hooks/useAppDispatch'

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹', USD: '$', EUR: '€', GBP: '£', JPY: '¥',
  AUD: 'A$', CAD: 'C$', THB: '฿', SGD: 'S$', AED: 'د.إ',
  CHF: 'Fr', MYR: 'RM', IDR: 'Rp', MAD: 'MAD', KES: 'KES',
}

function formatPrice(priceINR: number, currency: string): string {
  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' '
  if (currency === 'INR') return `${symbol}${priceINR.toLocaleString()}`
  const rate = exchangeRates[currency]
  if (!rate) return `₹${priceINR.toLocaleString()}`
  const converted = priceINR / exchangeRates['INR'] * rate
  return `${symbol}${converted.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
}

function parseDuration(duration: string) {
  const m = duration.match(/(\d+)\s*Days?\s*\/\s*(\d+)\s*Nights?/i)
  return m ? { days: m[1], nights: m[2] } : { days: '?', nights: '?' }
}

export default function Packages() {
  const currency = useAppSelector(s => s.ui.currency)

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      <div className="page-hero" style={{ height: '43vh' }}>
        <img src="https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1920&q=80" alt="Packages" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-navy-950/65" />
        <div className="relative z-10 text-center">
          <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">All-Inclusive</p>
          <h1 className="font-playfair text-5xl font-bold text-cream-100 mb-3">Travel Packages</h1>
          <p className="text-cream-300 max-w-lg mx-auto">Handcrafted trips covering flights, hotels, activities and more</p>
        </div>
      </div>
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {packages.map((pkg, i) => {
            const dur = parseDuration(pkg.duration)
            const discount = pkg.oldPrice ? Math.round((1 - pkg.price / pkg.oldPrice) * 100) : null
            return (
              <motion.div key={pkg._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}>
                <Link to={`/packages/${pkg._id}`} className="card card-hover block rounded-2xl overflow-hidden group">
                  <div className="relative h-52 overflow-hidden">
                    <img src={pkg.coverImage} alt={pkg.title} className="w-full h-full object-cover img-zoom" loading="lazy" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      {pkg.tag === 'Bestseller' && <Badge label="⭐ Bestseller" variant="gold" />}
                      {discount && <Badge label={`-${discount}%`} variant="red" />}
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      {pkg.tag && <Badge label={pkg.tag} variant="navy" />}
                      <span className="text-navy-400 text-xs">{dur.days}D / {dur.nights}N</span>
                    </div>
                    <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 text-lg mb-1">{pkg.title}</h3>
                    <p className="text-navy-500 text-sm line-clamp-2 mb-3">{pkg.destination}, {pkg.country}</p>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {pkg.includes.slice(0, 3).map(h => <span key={h} className="chip text-[10px]">{h}</span>)}
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        {pkg.oldPrice && <span className="text-navy-400 text-xs line-through mr-1">{formatPrice(pkg.oldPrice, currency)}</span>}
                        <span className="text-gold-500 font-bold text-lg">{formatPrice(pkg.price, currency)}</span>
                        <span className="text-navy-400 text-xs">/person</span>
                      </div>
                      <StarRating rating={pkg.rating} size="sm" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
