import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { StarRating, Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import { Modal } from '@components/ui/Modal'
import { useAppSelector } from '@hooks/useAppDispatch'

interface Review { id: string; itemName: string; type: string; rating: number; title: string; content: string; date: string; helpful: number; verified: boolean }

const INITIAL_REVIEWS: Review[] = [
  { id: '1', itemName: 'The Leela Palace, Udaipur', type: 'Hotel', rating: 5, title: 'A palace fit for royalty!', content: 'Absolutely stunning property with unmatched service. The lake view from our room at sunrise was breathtaking. Every staff member went above and beyond. Worth every rupee.', date: '2024-11-10', helpful: 34, verified: true },
  { id: '2', itemName: 'Hawa Mahal', type: 'Monument', rating: 4, title: 'Intricate architecture, crowded but worth it', content: 'The 953 windows are simply mesmerizing. Best viewed at sunrise before the crowds arrive. The guided tour adds great context. A must-see in Jaipur.', date: '2024-10-05', helpful: 28, verified: true },
  { id: '3', itemName: 'Rajasthan Heritage Tour', type: 'Package', rating: 5, title: 'Flawlessly organized, exceeded every expectation', content: 'From the desert camp in Jaisalmer to the stepwells of Abhaneri, every detail was perfect. Our guide Ranjit was incredibly knowledgeable. Already planning to book their Kerala package.', date: '2024-09-22', helpful: 47, verified: true },
]

export default function MyReviews() {
  const user = useAppSelector(s => s.auth.user)
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS)
  const [editReview, setEditReview] = useState<Review | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<Partial<Review>>({ rating: 5, title: '', content: '' })
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (user?._id) {
       const saved = localStorage.getItem(`ew_reviews_${user._id}`)
       if (saved) setReviews(JSON.parse(saved))
       else setReviews(INITIAL_REVIEWS)
       setLoaded(true)
    }
  }, [user?._id])

  useEffect(() => {
    if (user?._id && loaded) {
       localStorage.setItem(`ew_reviews_${user._id}`, JSON.stringify(reviews))
    }
  }, [reviews, user?._id, loaded])

  const handleSave = () => {
    if (!form.title?.trim() || !form.content?.trim()) return
    if (editReview) {
      setReviews(prev => prev.map(r => r.id === editReview.id ? { ...r, ...form } as Review : r))
    }
    setShowForm(false); setEditReview(null)
  }

  const openEdit = (r: Review) => { setForm({ rating: r.rating, title: r.title, content: r.content }); setEditReview(r); setShowForm(true) }
  const handleDelete = (id: string) => setReviews(prev => prev.filter(r => r.id !== id))
  const markHelpful = (id: string) => setReviews(prev => prev.map(r => r.id === id ? { ...r, helpful: r.helpful + 1 } : r))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-playfair text-3xl font-bold text-navy-900 dark:text-cream-200">My Reviews</h1>
        <p className="text-navy-500 mt-1">{reviews.length} reviews · helping thousands of travelers</p>
      </div>

      {reviews.length === 0 ? (
        <div className="card p-16 text-center">
          <span className="text-6xl">⭐</span>
          <h3 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mt-5 mb-2">No reviews yet</h3>
          <p className="text-navy-500">Reviews you leave on hotels, monuments, and packages will appear here.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {reviews.map((r, i) => (
            <motion.article key={r.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Badge label={r.type} variant="navy" />
                    {r.verified && <Badge label="Verified Stay" variant="green" />}
                    <span className="text-xs text-navy-400">{new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                  <h3 className="font-semibold text-navy-500 text-sm mb-0.5">{r.itemName}</h3>
                  <div className="flex items-center gap-2 mb-2">
                    <StarRating rating={r.rating} />
                    <span className="text-sm font-bold text-navy-900 dark:text-cream-200">{r.rating}/5</span>
                  </div>
                  <h2 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-2">{r.title}</h2>
                  <p className="text-navy-600 dark:text-navy-400 text-sm leading-relaxed">{r.content}</p>
                  <div className="flex items-center gap-4 mt-4 text-xs text-navy-400">
                    <button onClick={() => markHelpful(r.id)} className="hover:text-gold-500 transition-colors">👍 Helpful ({r.helpful})</button>
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(r)}>✏️ Edit</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(r.id)}>🗑 Delete</Button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Edit Review" size="md">
        <div className="p-4 space-y-4">
          <div>
            <label className="label">Your Rating</label>
            <StarRating rating={form.rating || 5} interactive onChange={v => setForm(f => ({ ...f, rating: v }))} />
          </div>
          <div><label className="label">Review Title</label><input className="input-field" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
          <div><label className="label">Your Review</label><textarea className="textarea-field h-32" value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} /></div>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
