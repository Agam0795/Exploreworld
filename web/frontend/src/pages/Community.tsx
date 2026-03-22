import { useState } from 'react'
import { motion } from 'framer-motion'
import { Badge, SectionHeader, Avatar, StarRating } from '@components/ui/index'
import { Button } from '@components/ui/Button'

interface Post { id: string; author: string; avatar: string; title: string; excerpt: string; category: string; image: string; likes: number; comments: number; reads: number; date: string; tags: string[]; featured?: boolean }

const POSTS: Post[] = [
  { id: '1', author: 'Priya Sharma', avatar: 'PS', title: '14 Days Backpacking Through Rajasthan on ₹25,000', excerpt: 'From the rose-pink city of Jaipur to the golden sands of Jaisalmer, here\'s every paisa I spent and every secret I discovered.', category: 'Budget Travel', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800', likes: 847, comments: 93, reads: 12400, date: '2 days ago', tags: ['Rajasthan', 'Budget', 'Solo'], featured: true },
  { id: '2', author: 'Arjun Mehta', avatar: 'AM', title: 'My Honeymoon in Bali: A Complete Guide for Indian Couples', excerpt: 'Everything from the best rice terrace sunrise to the most affordable but luxurious villas. Bali truly is paradise on earth.', category: 'Romantic', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', likes: 1243, comments: 156, reads: 23100, date: '5 days ago', tags: ['Bali', 'Honeymoon', 'Romantic'], featured: true },
  { id: '3', author: 'Kavya Nair', avatar: 'KN', title: 'Solo Female Travel in Kerala Backwaters — Safety Tips & Highlights', excerpt: 'As a solo woman traveler, I was nervous about my Kerala trip. Here\'s everything that surprised me (in the best way possible).', category: 'Adventure', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800', likes: 624, comments: 78, reads: 8900, date: '1 week ago', tags: ['Kerala', 'Solo Female', 'Safety'] },
  { id: '4', author: 'Rahul Gupta', avatar: 'RG', title: 'Chasing Snow: A Winter Road Trip Through Spiti Valley', excerpt: 'Minus 20°C, frozen rivers, and one of the most challenging yet rewarding journeys of my life. The Spiti circuit in winter is not for the faint-hearted.', category: 'Adventure', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', likes: 934, comments: 112, reads: 15670, date: '2 weeks ago', tags: ['Spiti', 'Winter', 'Road Trip'] },
  { id: '5', author: 'Ananya Iyer', avatar: 'AI', title: 'A Week in Japan: Temples, Ramen & Robot Restaurants', excerpt: 'Tokyo to Kyoto — the perfect 7-day itinerary with cultural tips every Indian traveler needs to know before flying.', category: 'Cultural', image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800', likes: 1867, comments: 234, reads: 34500, date: '3 weeks ago', tags: ['Japan', 'International', 'Culture'] },
  { id: '6', author: 'Dev Patel', avatar: 'DP', title: 'Luxury Desert Camping in Jaisalmer Under ₹8000/Night', excerpt: 'You don\'t need to break the bank for a luxury desert camp experience. Here are the best hidden gems.', category: 'Luxury', image: 'https://images.unsplash.com/photo-1523755231516-e43fd2e8dca5?w=800', likes: 456, comments: 45, reads: 6700, date: '1 month ago', tags: ['Jaisalmer', 'Luxury', 'Desert'] },
]

const CATEGORIES = ['All', 'Adventure', 'Budget Travel', 'Romantic', 'Cultural', 'Luxury', 'Solo', 'Family']
const TRENDING_TAGS = ['Rajasthan', 'Bali', 'Kerala', 'Japan', 'Himalayas', 'Solo', 'Budget', 'Honeymoon']

export default function Community() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set())
  const [showShare, setShowShare] = useState<string | null>(null)

  const filtered = activeCategory === 'All' ? POSTS : POSTS.filter(p => p.category === activeCategory)

  const handleLike = (id: string) => {
    setLikedPosts(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      {/* Hero */}
      <div className="relative bg-navy-950 py-20 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1920)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="relative z-10">
          <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">Traveler Community</p>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-cream-100 mb-4">Stories from the Road</h1>
          <p className="text-navy-400 max-w-lg mx-auto mb-8">Real experiences shared by real travelers. Discover tips, itineraries, and hidden gems.</p>
          <Button variant="primary" size="lg">✍️ Share Your Story</Button>
        </div>
      </div>

      <div className="container-custom py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main feed */}
          <div className="lg:col-span-3 space-y-8">
            {/* Categories */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeCategory === cat ? 'bg-gold-400 text-navy-950' : 'bg-cream-200 dark:bg-navy-800 text-navy-600 dark:text-navy-300 hover:bg-cream-300'}`}>{cat}</button>
              ))}
            </div>

            {/* Featured posts */}
            {activeCategory === 'All' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {POSTS.filter(p => p.featured).map((post, i) => (
                  <motion.article key={post.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card card-hover overflow-hidden group">
                    <div className="relative h-48 overflow-hidden">
                      <img src={post.image} alt={post.title} className="w-full h-full object-cover img-zoom" />
                      <div className="absolute top-3 left-3"><Badge label="Featured" variant="gold" /></div>
                      <div className="absolute top-3 right-3"><Badge label={post.category} variant="navy" /></div>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <Avatar name={post.author} size="sm" />
                        <div>
                          <p className="text-sm font-semibold text-navy-800 dark:text-cream-200">{post.author}</p>
                          <p className="text-xs text-navy-400">{post.date}</p>
                        </div>
                      </div>
                      <h2 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-2 group-hover:text-gold-500 transition-colors line-clamp-2">{post.title}</h2>
                      <p className="text-navy-500 text-sm line-clamp-2 mb-4">{post.excerpt}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs text-navy-400">
                          <button onClick={() => handleLike(post.id)} className={`flex items-center gap-1 transition-colors ${likedPosts.has(post.id) ? 'text-red-500' : 'hover:text-red-400'}`}>
                            {likedPosts.has(post.id) ? '❤️' : '🤍'} {post.likes + (likedPosts.has(post.id) ? 1 : 0)}
                          </button>
                          <span>💬 {post.comments}</span>
                          <span>👁 {(post.reads / 1000).toFixed(1)}k</span>
                        </div>
                        <button className="text-gold-500 text-sm font-medium hover:text-gold-400 transition-colors">Read more →</button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}

            {/* All posts */}
            <div className="space-y-5">
              {filtered.filter(p => activeCategory !== 'All' || !p.featured).map((post, i) => (
                <motion.article key={post.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="card card-hover overflow-hidden group">
                  <div className="flex gap-5 p-5">
                    <div className="hidden sm:block w-36 h-28 rounded-xl overflow-hidden shrink-0">
                      <img src={post.image} alt={post.title} className="w-full h-full object-cover img-zoom" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge label={post.category} variant="navy" />
                        {post.tags.slice(0, 2).map(t => <span key={t} className="text-xs text-navy-400 bg-cream-100 dark:bg-navy-800 px-2 py-0.5 rounded-full">#{t}</span>)}
                      </div>
                      <h2 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-1.5 group-hover:text-gold-500 transition-colors line-clamp-2">{post.title}</h2>
                      <p className="text-navy-500 text-sm line-clamp-2 mb-3">{post.excerpt}</p>
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <Avatar name={post.author} size="sm" />
                          <span className="text-xs text-navy-500">{post.author} · {post.date}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-navy-400">
                          <button onClick={() => handleLike(post.id)} className={`flex items-center gap-1 transition-colors ${likedPosts.has(post.id) ? 'text-red-500' : 'hover:text-red-400'}`}>
                            {likedPosts.has(post.id) ? '❤️' : '🤍'} {post.likes + (likedPosts.has(post.id) ? 1 : 0)}
                          </button>
                          <span>💬 {post.comments}</span>
                          <button onClick={() => setShowShare(showShare === post.id ? null : post.id)} className="hover:text-gold-400 transition-colors">🔗 Share</button>
                        </div>
                      </div>
                      {showShare === post.id && (
                        <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="mt-3 p-3 bg-cream-100 dark:bg-navy-800 rounded-xl">
                          <p className="text-xs text-navy-500 mb-2">Share this post:</p>
                          <div className="flex gap-2">
                            {['WhatsApp', 'Twitter', 'Copy Link'].map(s => <button key={s} className="px-3 py-1.5 text-xs rounded-lg bg-cream-200 dark:bg-navy-700 text-navy-600 dark:text-navy-300 hover:bg-gold-100 transition-colors">{s}</button>)}
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-6">
            {/* Write CTA */}
            <div className="card p-5 bg-gradient-to-br from-gold-400/20 to-gold-600/10 border border-gold-300/40">
              <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-2">Share Your Journey</h3>
              <p className="text-sm text-navy-500 mb-4">Write a travel story and inspire thousands of fellow travelers.</p>
              <Button variant="primary" fullWidth size="sm">✍️ Write a Post</Button>
            </div>

            {/* Trending tags */}
            <div className="card p-5">
              <h3 className="font-semibold text-navy-900 dark:text-cream-200 mb-3">🔥 Trending Tags</h3>
              <div className="flex flex-wrap gap-2">
                {TRENDING_TAGS.map(t => (
                  <button key={t} className="px-3 py-1.5 text-xs rounded-full bg-cream-100 dark:bg-navy-800 text-navy-600 dark:text-navy-300 hover:bg-gold-100 dark:hover:bg-gold-400/10 hover:text-gold-500 transition-colors">#{t}</button>
                ))}
              </div>
            </div>

            {/* Top contributors */}
            <div className="card p-5">
              <h3 className="font-semibold text-navy-900 dark:text-cream-200 mb-4">🌟 Top Contributors</h3>
              <div className="space-y-3">
                {[{ name: 'Ananya Iyer', posts: 24, followers: '12.4k' }, { name: 'Arjun Mehta', posts: 18, followers: '9.2k' }, { name: 'Priya Sharma', posts: 15, followers: '7.8k' }, { name: 'Rahul Gupta', posts: 12, followers: '5.6k' }].map(c => (
                  <div key={c.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar name={c.name} size="sm" />
                      <div>
                        <p className="text-sm font-medium text-navy-800 dark:text-cream-200">{c.name}</p>
                        <p className="text-xs text-navy-400">{c.posts} posts</p>
                      </div>
                    </div>
                    <span className="text-xs text-gold-500 font-medium">{c.followers}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Community stats */}
            <div className="card p-5">
              <h3 className="font-semibold text-navy-900 dark:text-cream-200 mb-4">📊 Community Stats</h3>
              <div className="space-y-3">
                {[{ emoji: '✍️', label: 'Travel Stories', val: '2,400+' }, { emoji: '🌍', label: 'Countries Covered', val: '78' }, { emoji: '👥', label: 'Active Members', val: '15,600+' }, { emoji: '❤️', label: 'Likes Given', val: '94,200+' }].map(s => (
                  <div key={s.label} className="flex items-center justify-between">
                    <span className="text-sm text-navy-600 dark:text-navy-400">{s.emoji} {s.label}</span>
                    <span className="font-bold text-navy-900 dark:text-cream-200 text-sm">{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
