import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { removeFromWishlist } from '@store/slices/wishlistSlice'
import { Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import type { Hotel } from '../../types'

const TYPE_LINKS: Record<string, string> = {
  destination: '/destinations', hotel: '/hotels', monument: '/monuments',
}

export default function Wishlist() {
  const dispatch = useAppDispatch()
  const { items } = useAppSelector(s => s.wishlist)

  const grouped = items.reduce((acc, item) => {
    if (!acc[item.type]) acc[item.type] = []
    acc[item.type].push(item)
    return acc
  }, {} as Record<string, typeof items>)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-playfair text-3xl font-bold text-navy-900 dark:text-cream-200">My Wishlist</h1>
        <p className="text-navy-500 mt-1">{items.length} saved items across {Object.keys(grouped).length} categories</p>
      </div>

      {items.length === 0 ? (
        <div className="card p-16 text-center">
          <span className="text-6xl">❤️</span>
          <h3 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mt-5 mb-2">Your wishlist is empty</h3>
          <p className="text-navy-500 mb-6">Save destinations, hotels, and experiences you love by clicking the heart icon.</p>
          <Link to="/destinations"><Button variant="primary">Start Exploring</Button></Link>
        </div>
      ) : (
        Object.entries(grouped).map(([type, typeItems]) => (
          <div key={type}>
            <h2 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mb-4 capitalize flex items-center gap-2">
              {type === 'hotel' ? '🏨' : type === 'destination' ? '🌍' : type === 'package' ? '📦' : type === 'guide' ? '🎭' : '🏛'} {type}s
              <span className="text-sm font-normal text-navy-400">({typeItems.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {typeItems.map((item, i) => (
                <motion.div key={item.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }} className="card card-hover overflow-hidden group">
                  <div className="relative h-40 overflow-hidden">
                    {item.item.coverImage ? (
                      <img src={item.item.coverImage} alt={item.item.name} className="w-full h-full object-cover img-zoom" />
                    ) : (
                      <div className="w-full h-full bg-cream-200 dark:bg-navy-800 flex items-center justify-center text-4xl">
                        {type === 'hotel' ? '🏨' : '🌍'}
                      </div>
                    )}
                    <button onClick={() => dispatch(removeFromWishlist(item.id))} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-red-500 hover:bg-white transition-all shadow-md">❤️</button>
                  </div>
                  <div className="p-4">
                    <Badge label={type} variant="navy" />
                    <h3 className="font-semibold text-navy-900 dark:text-cream-200 mt-2 mb-1 line-clamp-1">{item.item.name}</h3>
                    {item.type === 'hotel' && <p className="text-gold-500 font-bold text-sm">from ₹{((item.item as Hotel).pricePerNight * 83).toLocaleString()}/night</p>}
                    <div className="mt-3 flex gap-2">
                      <Link to={`${TYPE_LINKS[type] || '/destinations'}/${item.item._id}`} className="flex-1">
                        <Button variant="secondary" size="sm" fullWidth>View Details</Button>
                      </Link>
                      <Button variant="ghost" size="sm" onClick={() => dispatch(removeFromWishlist(item.id))}>🗑</Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
