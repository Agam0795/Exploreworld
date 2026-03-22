import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@components/ui/Button'

interface PackItem { id: string; name: string; checked: boolean; essential: boolean }
interface PackCategory { label: string; icon: string; items: PackItem[] }

const BASE_ITEMS: PackCategory[] = [
  { label: 'Documents & Money', icon: '📄', items: [{ id: 'd1', name: 'Passport (6+ months validity)', checked: false, essential: true }, { id: 'd2', name: 'Printed visa / e-Visa copy', checked: false, essential: true }, { id: 'd3', name: 'Travel insurance documents', checked: false, essential: true }, { id: 'd4', name: 'Hotel booking confirmations', checked: false, essential: false }, { id: 'd5', name: 'Foreign currency / travel card', checked: false, essential: true }, { id: 'd6', name: 'Emergency contacts written down', checked: false, essential: true }] },
  { label: 'Clothing & Accessories', icon: '👕', items: [{ id: 'c1', name: 'T-shirts / casual shirts', checked: false, essential: true }, { id: 'c2', name: 'Trousers / shorts', checked: false, essential: true }, { id: 'c3', name: 'Comfortable walking shoes', checked: false, essential: true }, { id: 'c4', name: 'Formal outfit (one set)', checked: false, essential: false }, { id: 'c5', name: 'Sunglasses', checked: false, essential: false }, { id: 'c6', name: 'Hat or cap', checked: false, essential: false }] },
  { label: 'Toiletries & Health', icon: '🧴', items: [{ id: 'h1', name: 'Sunscreen SPF 50+', checked: false, essential: true }, { id: 'h2', name: 'Insect repellent', checked: false, essential: false }, { id: 'h3', name: 'Personal medications', checked: false, essential: true }, { id: 'h4', name: 'Basic first-aid kit', checked: false, essential: true }, { id: 'h5', name: 'Toothbrush & toothpaste', checked: false, essential: true }, { id: 'h6', name: 'Hand sanitizer', checked: false, essential: true }] },
  { label: 'Electronics & Tech', icon: '📱', items: [{ id: 'e1', name: 'Phone + charger', checked: false, essential: true }, { id: 'e2', name: 'Universal power adapter', checked: false, essential: true }, { id: 'e3', name: 'Portable power bank', checked: false, essential: false }, { id: 'e4', name: 'Camera + memory cards', checked: false, essential: false }, { id: 'e5', name: 'Earphones / headphones', checked: false, essential: false }, { id: 'e6', name: 'Laptop / tablet (if needed)', checked: false, essential: false }] },
  { label: 'Miscellaneous', icon: '🎒', items: [{ id: 'm1', name: 'Day backpack / tote bag', checked: false, essential: true }, { id: 'm2', name: 'Reusable water bottle', checked: false, essential: true }, { id: 'm3', name: 'Travel pillow & eye mask', checked: false, essential: false }, { id: 'm4', name: 'Padlocks for luggage', checked: false, essential: false }, { id: 'm5', name: 'Ziplock bags (various sizes)', checked: false, essential: false }, { id: 'm6', name: 'Umbrella / rain poncho', checked: false, essential: false }] },
]

const TRIP_EXTRAS: Record<string, PackItem[]> = {
  beach: [{ id: 'b1', name: 'Swimwear / swimsuit', checked: false, essential: true }, { id: 'b2', name: 'Beach towel', checked: false, essential: true }, { id: 'b3', name: 'Flip-flops / sandals', checked: false, essential: true }, { id: 'b4', name: 'Waterproof phone pouch', checked: false, essential: false }, { id: 'b5', name: 'Snorkel gear (if needed)', checked: false, essential: false }],
  mountain: [{ id: 'mt1', name: 'Warm jacket / down vest', checked: false, essential: true }, { id: 'mt2', name: 'Thermal innerwear', checked: false, essential: true }, { id: 'mt3', name: 'Trekking boots', checked: false, essential: true }, { id: 'mt4', name: 'Altitude sickness pills', checked: false, essential: false }, { id: 'mt5', name: 'Trekking poles', checked: false, essential: false }],
  city: [{ id: 'ci1', name: 'Comfortable walking shoes (extra)', checked: false, essential: true }, { id: 'ci2', name: 'Metro/transit card holder', checked: false, essential: false }, { id: 'ci3', name: 'Collapsible shopping bag', checked: false, essential: false }],
  spiritual: [{ id: 'sp1', name: 'Modest clothing for temples', checked: false, essential: true }, { id: 'sp2', name: 'Socks (for temple entry)', checked: false, essential: true }, { id: 'sp3', name: 'Portable prayer items', checked: false, essential: false }],
}

type TripType = 'beach' | 'mountain' | 'city' | 'spiritual'

export default function PackingList() {
  const [tripType, setTripType] = useState<TripType>('city')
  const [categories, setCategories] = useState<PackCategory[]>(BASE_ITEMS)
  const [extraChecked, setExtraChecked] = useState<Record<string, boolean>>({})
  const [customItem, setCustomItem] = useState('')
  const [showOnlyUnchecked, setShowOnlyUnchecked] = useState(false)

  const allItems = categories.flatMap(c => c.items)
  const checkedCount = allItems.filter(i => i.checked).length + Object.values(extraChecked).filter(Boolean).length
  const totalCount = allItems.length + (TRIP_EXTRAS[tripType]?.length || 0)
  const progress = Math.round((checkedCount / totalCount) * 100)

  const toggleItem = (catIdx: number, itemId: string) => {
    setCategories(prev => prev.map((c, ci) => ci !== catIdx ? c : { ...c, items: c.items.map(i => i.id === itemId ? { ...i, checked: !i.checked } : i) }))
  }
  const addCustom = () => {
    if (!customItem.trim()) return
    setCategories(prev => prev.map((c, i) => i === 4 ? { ...c, items: [...c.items, { id: 'custom-' + Date.now(), name: customItem, checked: false, essential: false }] } : c))
    setCustomItem('')
  }
  const resetAll = () => { setCategories(BASE_ITEMS.map(c => ({ ...c, items: c.items.map(i => ({ ...i, checked: false })) }))); setExtraChecked({}) }

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      <div className="bg-navy-950 py-16 text-center">
        <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">Pack Smarter</p>
        <h1 className="font-playfair text-4xl md:text-5xl font-bold text-cream-100 mb-4">Packing List</h1>
        <p className="text-navy-400 max-w-xl mx-auto">Never forget the essentials. Smart packing list tailored to your trip type.</p>
      </div>

      <div className="container-custom py-12 max-w-4xl">
        {/* Trip type selector */}
        <div className="card p-5 mb-6">
          <label className="label">Trip Type</label>
          <div className="grid grid-cols-4 gap-3 mt-2">
            {([['beach', '🏖', 'Beach'], ['mountain', '🏔', 'Mountain'], ['city', '🏙', 'City Trip'], ['spiritual', '🕌', 'Spiritual']] as const).map(([key, icon, label]) => (
              <button key={key} onClick={() => setTripType(key)} className={`p-4 rounded-xl text-center border transition-all ${tripType === key ? 'border-gold-400 bg-gold-400/10' : 'border-cream-300 dark:border-navy-700 hover:border-gold-300'}`}>
                <span className="text-2xl">{icon}</span>
                <p className={`text-sm font-medium mt-1 ${tripType === key ? 'text-gold-500' : 'text-navy-700 dark:text-navy-300'}`}>{label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Progress */}
        <div className="card p-5 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-navy-900 dark:text-cream-200">Packing Progress</h3>
            <span className="text-gold-500 font-bold">{progress}%</span>
          </div>
          <div className="h-3 bg-cream-200 dark:bg-navy-700 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.6 }} className="h-full bg-gradient-to-r from-gold-400 to-gold-500 rounded-full" />
          </div>
          <div className="flex items-center justify-between mt-3 text-sm text-navy-500">
            <span>{checkedCount} of {totalCount} items packed</span>
            <div className="flex gap-3">
              <button onClick={() => setShowOnlyUnchecked(v => !v)} className="text-gold-500 hover:text-gold-400 text-xs">{showOnlyUnchecked ? 'Show all' : 'Show unpacked only'}</button>
              <button onClick={resetAll} className="text-navy-400 hover:text-red-400 text-xs">Reset all</button>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-5">
          {categories.map((cat, catIdx) => {
            const items = showOnlyUnchecked ? cat.items.filter(i => !i.checked) : cat.items
            if (items.length === 0) return null
            return (
              <div key={cat.label} className="card p-5">
                <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-4">{cat.icon} {cat.label}</h3>
                <div className="space-y-2">
                  {items.map(item => (
                    <label key={item.id} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-cream-50 dark:hover:bg-navy-800 transition-colors ${item.checked ? 'opacity-60' : ''}`}>
                      <input type="checkbox" checked={item.checked} onChange={() => toggleItem(catIdx, item.id)} className="w-4 h-4 rounded border-cream-400 accent-gold-400" />
                      <span className={`text-sm flex-1 ${item.checked ? 'line-through text-navy-400' : 'text-navy-700 dark:text-navy-300'}`}>{item.name}</span>
                      {item.essential && !item.checked && <span className="text-xs text-red-400 font-medium">Essential</span>}
                    </label>
                  ))}
                </div>
              </div>
            )
          })}

          {/* Trip-specific extras */}
          {TRIP_EXTRAS[tripType] && (
            <div className="card p-5 border border-gold-300/40">
              <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-1">{tripType === 'beach' ? '🏖' : tripType === 'mountain' ? '🏔' : tripType === 'city' ? '🏙' : '🕌'} {tripType.charAt(0).toUpperCase() + tripType.slice(1)} Essentials</h3>
              <p className="text-xs text-gold-500 mb-4">Extras for your {tripType} trip</p>
              <div className="space-y-2">
                {TRIP_EXTRAS[tripType].map(item => (
                  <label key={item.id} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-cream-50 dark:hover:bg-navy-800 transition-colors ${extraChecked[item.id] ? 'opacity-60' : ''}`}>
                    <input type="checkbox" checked={!!extraChecked[item.id]} onChange={() => setExtraChecked(p => ({ ...p, [item.id]: !p[item.id] }))} className="w-4 h-4 rounded border-cream-400 accent-gold-400" />
                    <span className={`text-sm flex-1 ${extraChecked[item.id] ? 'line-through text-navy-400' : 'text-navy-700 dark:text-navy-300'}`}>{item.name}</span>
                    {item.essential && !extraChecked[item.id] && <span className="text-xs text-red-400 font-medium">Essential</span>}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Add custom item */}
          <div className="card p-5">
            <h3 className="font-semibold text-navy-900 dark:text-cream-200 mb-3">➕ Add Custom Item</h3>
            <div className="flex gap-3">
              <input className="input-field flex-1" value={customItem} onChange={e => setCustomItem(e.target.value)} onKeyDown={e => e.key === 'Enter' && addCustom()} placeholder="Type an item and press Enter..." />
              <Button variant="primary" size="sm" onClick={addCustom}>Add</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
