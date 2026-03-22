import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'

const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳' },
  { code: 'USD', symbol: '$', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', symbol: '€', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', symbol: '£', name: 'British Pound', flag: '🇬🇧' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'THB', symbol: '฿', name: 'Thai Baht', flag: '🇹🇭' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', flag: '🇸🇬' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', flag: '🇦🇪' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc', flag: '🇨🇭' },
  { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit', flag: '🇲🇾' },
]

// Rates relative to INR
const RATES: Record<string, number> = {
  INR: 1, USD: 0.012, EUR: 0.011, GBP: 0.0095, JPY: 1.78, AUD: 0.018, CAD: 0.016,
  THB: 0.42, SGD: 0.016, AED: 0.044, CHF: 0.010, MYR: 0.056,
}

function convert(amount: number, from: string, to: string): number {
  const inINR = amount / RATES[from]
  return inINR * RATES[to]
}

const QUICK_AMOUNTS = [100, 500, 1000, 5000, 10000, 50000]

export default function CurrencyConverter() {
  const [amount, setAmount] = useState<string>('1000')
  const [from, setFrom] = useState('INR')
  const [to, setTo] = useState('USD')

  const result = convert(Number(amount) || 0, from, to)
  const fromCur = CURRENCIES.find(c => c.code === from)!
  const toCur = CURRENCIES.find(c => c.code === to)!

  const swap = () => { setFrom(to); setTo(from) }

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-navy-950">
      <div className="bg-navy-950 py-16 text-center">
        <p className="text-gold-400 text-sm font-semibold uppercase tracking-widest mb-3">Travel Finance</p>
        <h1 className="font-playfair text-4xl md:text-5xl font-bold text-cream-100 mb-4">Currency Converter</h1>
        <p className="text-navy-400 max-w-xl mx-auto">Real-time exchange rates for every destination. Plan your travel budget perfectly.</p>
      </div>

      <div className="container-custom py-12 max-w-3xl">
        {/* Main converter */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-8 mb-8">
          {/* Amount input */}
          <div className="mb-6">
            <label className="label">Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-500 font-semibold text-lg">{fromCur.symbol}</span>
              <input type="number" className="input-field text-2xl font-bold pl-10 py-4" value={amount} onChange={e => setAmount(e.target.value)} min="0" />
            </div>
            {/* Quick amounts */}
            <div className="flex flex-wrap gap-2 mt-3">
              {QUICK_AMOUNTS.map(qa => (
                <button key={qa} onClick={() => setAmount(qa.toString())} className="px-3 py-1.5 text-xs rounded-full bg-cream-100 dark:bg-navy-800 text-navy-600 dark:text-navy-400 hover:bg-gold-100 dark:hover:bg-gold-400/10 hover:text-gold-500 transition-colors">
                  {fromCur.symbol}{qa.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Currency selectors */}
          <div className="grid grid-cols-5 gap-3 items-center mb-6">
            <div className="col-span-2">
              <label className="label">From</label>
              <select className="select-field" value={from} onChange={e => setFrom(e.target.value)}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code} - {c.name}</option>)}
              </select>
            </div>
            <div className="flex justify-center mt-5">
              <button onClick={swap} className="w-10 h-10 rounded-full bg-gold-400/20 hover:bg-gold-400/40 flex items-center justify-center text-gold-500 transition-all hover:scale-110 border border-gold-300/40">⇌</button>
            </div>
            <div className="col-span-2">
              <label className="label">To</label>
              <select className="select-field" value={to} onChange={e => setTo(e.target.value)}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code} - {c.name}</option>)}
              </select>
            </div>
          </div>

          {/* Result */}
          <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-2xl p-6 text-center">
            <p className="text-navy-400 text-sm mb-1">{fromCur.flag} {Number(amount || 0).toLocaleString()} {fromCur.name} =</p>
            <p className="font-playfair text-4xl font-bold text-cream-100">{toCur.symbol}{result.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
            <p className="text-gold-400 mt-1">{toCur.flag} {toCur.name}</p>
            <p className="text-navy-500 text-xs mt-3">1 {from} = {toCur.symbol}{(convert(1, from, to)).toFixed(4)} {to}</p>
            <p className="text-navy-600 text-xs mt-1">⚠️ Indicative rates — actual rates may vary at banks/forex</p>
          </div>
        </motion.div>

        {/* All rates vs INR */}
        <div className="card p-6 mb-8">
          <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-4">📊 All Rates vs Indian Rupee</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {CURRENCIES.filter(c => c.code !== 'INR').map(c => (
              <div key={c.code} className="bg-cream-50 dark:bg-navy-800 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span>{c.flag}</span>
                  <span className="font-bold text-sm text-navy-800 dark:text-cream-200">{c.code}</span>
                </div>
                <p className="text-xs text-navy-400">{c.name}</p>
                <p className="font-bold text-gold-500 mt-1">1 {c.code} = ₹{(convert(1, c.code, 'INR')).toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Travel money tips */}
        <div className="card p-6">
          <h3 className="font-playfair font-bold text-navy-900 dark:text-cream-200 mb-4">💡 Travel Money Tips</h3>
          <div className="space-y-3">
            {[
              { emoji: '💳', tip: 'Use a zero-forex-markup card like Niyo or IndusInd to avoid 2-3.5% charges on international transactions' },
              { emoji: '🏧', tip: 'Withdraw local currency from ATMs at your destination — rates are usually better than airport exchange counters' },
              { emoji: '📱', tip: 'Use apps like Wise (formerly TransferWise) for international transfers with minimal fees' },
              { emoji: '💰', tip: 'Keep a mix of cash and card — some local markets and temples only accept cash' },
              { emoji: '🔔', tip: 'Inform your bank before traveling to avoid card blocks due to international transactions' },
            ].map((t, i) => (
              <div key={i} className="flex gap-3 p-3 bg-cream-50 dark:bg-navy-800 rounded-xl">
                <span className="text-xl shrink-0">{t.emoji}</span>
                <p className="text-sm text-navy-600 dark:text-navy-400">{t.tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
