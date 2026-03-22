import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Badge } from '@components/ui/index'
import { Button } from '@components/ui/Button'

const COUNTRIES = ['India', 'United States', 'United Kingdom', 'France', 'Germany', 'Japan', 'Australia', 'Canada', 'UAE', 'Singapore', 'Thailand', 'Indonesia', 'Maldives', 'Nepal', 'Sri Lanka', 'Bhutan', 'Bangladesh', 'China', 'South Korea', 'Italy', 'Spain']

interface VisaInfo { type: string; required: boolean; duration: string; cost: number; processingTime: string; validity: string; documents: string[]; tips: string[]; restrictions: string[] }

function getMockVisa(from: string, to: string): VisaInfo | null {
  if (!from || !to || from === to) return null
  const visaOnArrival = ['Maldives', 'Thailand', 'Nepal', 'Sri Lanka', 'Indonesia']
  const visaFree = ['Bhutan'] // for Indians
  const eVisa = ['Singapore', 'UAE', 'Japan', 'South Korea', 'Australia']

  if (from === 'India') {
    if (visaFree.includes(to)) return { type: 'Visa Free', required: false, duration: 'Up to 30 days', cost: 0, processingTime: 'On arrival', validity: 'Single/Multiple entry', documents: ['Valid Passport (6 months validity)', 'Return flight ticket', 'Hotel booking'], tips: ['No visa required for Indian citizens', 'Ensure passport is valid for 6+ months'], restrictions: [] }
    if (visaOnArrival.includes(to)) return { type: 'Visa on Arrival', required: true, duration: 'Up to 30 days', cost: to === 'Maldives' ? 0 : 35, processingTime: '15–30 mins at airport', validity: 'Single entry', documents: ['Passport', 'Return ticket', 'Hotel booking', 'USD 35 cash (if applicable)', 'Passport-size photos'], tips: ['Carry exact change for visa fee', 'Have all documents ready before landing', 'Immigration queues can be long — be patient'], restrictions: ['Proof of sufficient funds required'] }
    if (eVisa.includes(to)) return { type: 'e-Visa', required: true, duration: 'Up to 30–90 days', cost: 50, processingTime: '3–7 business days', validity: 'Single/Multiple entry', documents: ['Scanned passport copy', 'Passport-size photo (digital)', 'Return flight itinerary', 'Bank statement (last 3 months)', 'Travel insurance'], tips: ['Apply at least 2 weeks before travel', 'Double-check all details — errors can cause rejection', 'Keep printout of e-visa approval'], restrictions: ['Cannot extend e-Visa without leaving country'] }
    return { type: 'Sticker Visa', required: true, duration: 'Up to 90 days', cost: 100, processingTime: '5–15 business days', validity: 'Single/Multiple entry', documents: ['Original passport + photocopies', 'Visa application form', 'Recent passport photos', 'Bank statements (6 months)', 'Confirmed bookings', 'Cover letter', 'Travel insurance'], tips: ['Apply through official embassy or registered agent', 'Ensure your financial documents are in order', 'ITR (Income Tax Returns) can strengthen your application'], restrictions: ['Must have return/onward journey proof', 'Cannot work on tourist visa'] }
  }
  return { type: 'Visa Required', required: true, duration: 'Up to 30 days', cost: 75, processingTime: '5–10 business days', validity: 'Single entry', documents: ['Valid passport', 'Application form', 'Photo', 'Bank statement', 'Flight itinerary', 'Hotel booking', 'Travel insurance'], tips: ['Apply well in advance', 'Ensure all documents are in order'], restrictions: ['Proof of sufficient funds required'] }
}

export default function VisaChecker() {
  const [from, setFrom] = useState('India')
  const [to, setTo] = useState('')
  const [result, setResult] = useState<VisaInfo | null>(null)
  const [searched, setSearched] = useState(false)

  const handleCheck = () => { const r = getMockVisa(from, to); setResult(r); setSearched(true) }

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      {/* Hero */}
      <div className="bg-navy-950 py-16 text-center">
        <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">Travel Smart</p>
        <h1 className="font-playfair text-4xl md:text-5xl font-bold text-cream-100 mb-4">Visa Checker</h1>
        <p className="text-navy-400 max-w-xl mx-auto">Instantly check visa requirements between any two countries</p>
      </div>

      <div className="container-custom py-12 max-w-3xl">
        {/* Search form */}
        <div className="card p-8 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="label">Your Nationality</label>
              <select className="select-field" value={from} onChange={e => { setFrom(e.target.value); setSearched(false) }}>
                {COUNTRIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Destination Country</label>
              <select className="select-field" value={to} onChange={e => { setTo(e.target.value); setSearched(false) }}>
                <option value="">Select destination...</option>
                {COUNTRIES.filter(c => c !== from).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <Button variant="primary" fullWidth size="lg" onClick={handleCheck} loading={false}>🔍 Check Visa Requirements</Button>
        </div>

        {/* Result */}
        <AnimatePresence>
          {searched && to && result && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
              {/* Summary card */}
              <div className={`card p-6 border-l-4 ${result.required ? (result.type === 'Visa on Arrival' || result.type === 'e-Visa' ? 'border-yellow-400' : 'border-red-400') : 'border-green-400'}`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200">{from} → {to}</h2>
                    <p className="text-navy-500 text-sm mt-1">Visa requirements as of 2024</p>
                  </div>
                  <div className="text-center">
                    <span className="text-5xl">{result.required ? (result.type.includes('Arrival') ? '🛬' : result.type.includes('e-Visa') ? '💻' : '🏛') : '✅'}</span>
                  </div>
                </div>
                <Badge label={result.type} variant={result.required ? 'gold' : 'green'} />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5">
                  {[{ label: 'Duration', val: result.duration }, { label: 'Cost', val: result.cost === 0 ? 'Free' : `~$${result.cost}` }, { label: 'Processing', val: result.processingTime }, { label: 'Validity', val: result.validity }].map(s => (
                    <div key={s.label} className="bg-cream-50 dark:bg-navy-800 rounded-xl p-3">
                      <p className="text-xs text-navy-400">{s.label}</p>
                      <p className="font-bold text-sm text-navy-800 dark:text-cream-200 mt-0.5">{s.val}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Documents */}
              <div className="card p-6">
                <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-4">📄 Required Documents</h3>
                <ul className="space-y-2">
                  {result.documents.map((d, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-navy-700 dark:text-navy-300">
                      <span className="text-green-500 shrink-0 mt-0.5">✓</span>{d}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tips and restrictions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {result.tips.length > 0 && (
                  <div className="card p-5">
                    <h3 className="font-semibold text-navy-900 dark:text-cream-200 mb-3">💡 Pro Tips</h3>
                    <ul className="space-y-2">{result.tips.map((t, i) => <li key={i} className="text-sm text-navy-600 dark:text-navy-400 flex gap-2"><span className="text-gold-400 shrink-0">•</span>{t}</li>)}</ul>
                  </div>
                )}
                {result.restrictions.length > 0 && (
                  <div className="card p-5">
                    <h3 className="font-semibold text-navy-900 dark:text-cream-200 mb-3">⚠️ Important Notes</h3>
                    <ul className="space-y-2">{result.restrictions.map((r, i) => <li key={i} className="text-sm text-navy-600 dark:text-navy-400 flex gap-2"><span className="text-red-400 shrink-0">!</span>{r}</li>)}</ul>
                  </div>
                )}
              </div>

              <p className="text-xs text-navy-400 text-center">⚠️ Visa requirements change frequently. Always verify with the official embassy before travel.</p>
            </motion.div>
          )}
          {searched && !to && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-8 text-center">
              <p className="text-navy-500">Please select a destination country to check visa requirements.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Popular routes */}
        {!searched && (
          <div className="card p-6">
            <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-4">🔥 Popular Routes for Indian Travelers</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[['India', 'Thailand'], ['India', 'Maldives'], ['India', 'UAE'], ['India', 'Singapore'], ['India', 'Japan'], ['India', 'Bhutan']].map(([f, t]) => (
                <button key={t} onClick={() => { setFrom(f); setTo(t) }} className="flex items-center justify-between p-3 bg-cream-100 dark:bg-navy-800 rounded-xl hover:bg-gold-50 dark:hover:bg-gold-400/10 transition-colors text-sm">
                  <span className="text-navy-700 dark:text-navy-300">{f} → {t}</span>
                  <span className="text-gold-500">→</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
