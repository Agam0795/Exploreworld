import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'
import { useAppSelector } from '@hooks/useAppDispatch'

interface JournalEntry { id: string; title: string; destination: string; date: string; mood: string; content: string; images: string[]; tags: string[]; weather: string; rating: number }

const MOODS = ['😊 Happy', '😍 Amazed', '😌 Peaceful', '🥳 Excited', '🤔 Thoughtful', '😴 Exhausted']

const INITIAL_ENTRIES: JournalEntry[] = [
  { id: '1', title: 'Sunrise at Tiger Hill, Darjeeling', destination: 'Darjeeling, West Bengal', date: '2024-11-15', mood: '😍 Amazed', content: 'Words fail to describe the view when Kanchenjunga emerged from the clouds, bathed in dawn\'s golden light. After a grueling 3 AM wake-up and a freezing jeep ride, every second was worth it. The tea gardens below caught the mist perfectly — I understood why this place was called "Queen of the Hills."', images: ['https://images.unsplash.com/photo-1544535830-9df3f56fff6a?w=400'], tags: ['Sunrise', 'Mountains', 'Tea Gardens'], weather: '12°C, partly cloudy', rating: 5 },
  { id: '2', title: 'Lost in the Bylanes of Varanasi', destination: 'Varanasi, Uttar Pradesh', date: '2024-10-22', mood: '🤔 Thoughtful', content: 'There\'s no city quite like Varanasi. Ancient and eternal, chaotic yet serene. I wandered through the ghats at dawn watching the rituals unfold — a constant dance of life, death, and renewal. The Ganga Aarti at Dashashwamedh was a spectacle I\'ll carry forever.', images: [], tags: ['Spirituality', 'Heritage', 'Ghats'], weather: '28°C, sunny', rating: 5 },
]

export default function Journal() {
  const user = useAppSelector(s => s.auth.user)
  const [entries, setEntries] = useState<JournalEntry[]>(INITIAL_ENTRIES)
  const [editEntry, setEditEntry] = useState<JournalEntry | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [viewEntry, setViewEntry] = useState<JournalEntry | null>(null)
  const [form, setForm] = useState<Partial<JournalEntry>>({ title: '', destination: '', date: new Date().toISOString().split('T')[0], mood: MOODS[0], content: '', tags: [], weather: '', rating: 5 })
  const tagRef = useRef<HTMLInputElement>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (user?._id) {
       const saved = localStorage.getItem(`ew_journal_${user._id}`)
       if (saved) setEntries(JSON.parse(saved))
       else setEntries(INITIAL_ENTRIES)
       setLoaded(true)
    }
  }, [user?._id])

  useEffect(() => {
    if (user?._id && loaded) {
       localStorage.setItem(`ew_journal_${user._id}`, JSON.stringify(entries))
    }
  }, [entries, user?._id, loaded])

  const openNew = () => { setForm({ title: '', destination: '', date: new Date().toISOString().split('T')[0], mood: MOODS[0], content: '', tags: [], weather: '', rating: 5 }); setEditEntry(null); setShowForm(true) }
  const openEdit = (e: JournalEntry) => { setForm({ ...e }); setEditEntry(e); setShowForm(true) }
  const handleSave = () => {
    if (!form.title?.trim() || !form.content?.trim()) return
    if (editEntry) {
      setEntries(prev => prev.map(e => e.id === editEntry.id ? { ...e, ...form } as JournalEntry : e))
    } else {
      setEntries(prev => [{ ...form, id: Date.now().toString(), images: [] } as JournalEntry, ...prev])
    }
    setShowForm(false)
  }
  const handleDelete = (id: string) => setEntries(prev => prev.filter(e => e.id !== id))
  const addTag = () => {
    const v = tagRef.current?.value.trim()
    if (v && !form.tags?.includes(v)) { setForm(f => ({ ...f, tags: [...(f.tags || []), v] })); if (tagRef.current) tagRef.current.value = '' }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-3xl font-bold text-navy-900 dark:text-cream-200">Travel Journal</h1>
          <p className="text-navy-500 mt-1">{entries.length} memories recorded</p>
        </div>
        <Button variant="primary" onClick={openNew}>✍️ New Entry</Button>
      </div>

      {/* Entries grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {entries.map((entry, i) => (
          <motion.article key={entry.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card card-hover overflow-hidden group">
            {entry.images[0] && <img src={entry.images[0]} alt={entry.title} className="h-40 w-full object-cover img-zoom" />}
            <div className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{entry.mood.split(' ')[0]}</span>
                <span className="text-xs text-navy-400">{new Date(entry.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <span className="ml-auto text-gold-400">{'⭐'.repeat(entry.rating)}</span>
              </div>
              <h2 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-1 group-hover:text-gold-500 transition-colors">{entry.title}</h2>
              <p className="text-xs text-navy-400 mb-2">📍 {entry.destination} · ☁️ {entry.weather}</p>
              <p className="text-navy-600 dark:text-navy-400 text-sm line-clamp-3 mb-3">{entry.content}</p>
              <div className="flex flex-wrap gap-1 mb-3">
                {entry.tags.map(t => <Badge key={t} label={`#${t}`} variant="navy" />)}
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => setViewEntry(entry)}>Read More</Button>
                <Button variant="ghost" size="sm" onClick={() => openEdit(entry)}>✏️</Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(entry.id)}>🗑</Button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {entries.length === 0 && (
        <div className="card p-16 text-center">
          <span className="text-6xl">📔</span>
          <h3 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 mt-5 mb-2">Start your travel journal</h3>
          <p className="text-navy-500">Capture memories, stories and tips from your adventures.</p>
        </div>
      )}

      {/* View modal */}
      <AnimatePresence>
        {viewEntry && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setViewEntry(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={e => e.stopPropagation()} className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {viewEntry.images[0] && <img src={viewEntry.images[0]} alt={viewEntry.title} className="w-full h-56 object-cover" />}
              <div className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span>{viewEntry.mood}</span>
                  <span className="text-xs text-navy-400">{new Date(viewEntry.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
                <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200 mb-1">{viewEntry.title}</h2>
                <p className="text-sm text-navy-400 mb-4">📍 {viewEntry.destination} · ☁️ {viewEntry.weather}</p>
                <p className="text-navy-700 dark:text-navy-300 leading-relaxed whitespace-pre-wrap">{viewEntry.content}</p>
                <div className="flex flex-wrap gap-1 mt-4">{viewEntry.tags.map(t => <Badge key={t} label={`#${t}`} variant="navy" />)}</div>
                <Button variant="secondary" size="sm" className="mt-5" onClick={() => setViewEntry(null)}>Close</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Form modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200">{editEntry ? 'Edit Entry' : 'New Journal Entry'}</h2>
                  <button onClick={() => setShowForm(false)} className="text-navy-400 hover:text-navy-600 text-xl">×</button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2"><label className="label">Title</label><input className="input-field" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Give your memory a title..." /></div>
                  <div><label className="label">Destination</label><input className="input-field" value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} placeholder="Where were you?" /></div>
                  <div><label className="label">Date</label><input type="date" className="input-field" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
                  <div><label className="label">Mood</label>
                    <select className="select-field" value={form.mood} onChange={e => setForm(f => ({ ...f, mood: e.target.value }))}>
                      {MOODS.map(m => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                  <div><label className="label">Weather</label><input className="input-field" value={form.weather} onChange={e => setForm(f => ({ ...f, weather: e.target.value }))} placeholder="e.g. 22°C, sunny" /></div>
                  <div><label className="label">Rating</label>
                    <div className="flex gap-1 mt-2">
                      {[1,2,3,4,5].map(n => <button key={n} onClick={() => setForm(f => ({ ...f, rating: n }))} className={`text-2xl transition-transform hover:scale-110 ${(form.rating || 0) >= n ? 'text-gold-400' : 'text-cream-300'}`}>⭐</button>)}
                    </div>
                  </div>
                  <div className="col-span-2"><label className="label">Your Story</label><textarea className="textarea-field h-36" value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} placeholder="Write about your experience..." /></div>
                  <div className="col-span-2">
                    <label className="label">Tags</label>
                    <div className="flex gap-2 mb-2">
                      <input ref={tagRef} className="input-field flex-1" placeholder="Add a tag..." onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())} />
                      <Button variant="secondary" size="sm" onClick={addTag}>Add</Button>
                    </div>
                    <div className="flex flex-wrap gap-1">{form.tags?.map(t => <span key={t} className="px-2 py-0.5 bg-cream-100 dark:bg-navy-800 rounded-full text-xs text-navy-600 dark:text-navy-400 flex items-center gap-1">#{t}<button onClick={() => setForm(f => ({ ...f, tags: f.tags?.filter(x => x !== t) }))} className="text-red-400 hover:text-red-500">×</button></span>)}</div>
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
                  <Button variant="primary" onClick={handleSave}>{editEntry ? 'Save Changes' : 'Add Entry'}</Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
