import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { toggleTheme, setLanguage, setCurrency } from '@store/slices/uiSlice'
import { logout } from '@store/slices/authSlice'
import { Button } from '@components/ui/Button'
import { useNavigate } from 'react-router-dom'

const LANGUAGES = [{ code: 'en', label: 'English' }, { code: 'hi', label: 'हिंदी' }, { code: 'fr', label: 'Français' }, { code: 'es', label: 'Español' }]
const CURRENCIES = [{ code: 'INR', symbol: '₹', label: 'Indian Rupee' }, { code: 'USD', symbol: '$', label: 'US Dollar' }, { code: 'EUR', symbol: '€', label: 'Euro' }, { code: 'GBP', symbol: '£', label: 'British Pound' }, { code: 'JPY', symbol: '¥', label: 'Japanese Yen' }]

export default function Settings() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAppSelector(s => s.auth)
  const { theme, language, currency } = useAppSelector(s => s.ui)

  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', phone: '', bio: '', avatar: '' })
  const [notifications, setNotifications] = useState({ email: true, deals: true, bookingUpdates: true, newsletter: false, sms: false })
  const [saved, setSaved] = useState(false)

  const handleSaveProfile = () => { setSaved(true); setTimeout(() => setSaved(false), 2000) }
  const handleLogout = () => { dispatch(logout()); navigate('/login') }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="font-playfair text-3xl font-bold text-navy-900 dark:text-cream-200">Settings</h1>
        <p className="text-navy-500 mt-1">Manage your account preferences and privacy</p>
      </div>

      {/* Profile */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6 space-y-5">
        <h2 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200 flex items-center gap-2">👤 Profile Information</h2>

        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gold-400 flex items-center justify-center text-navy-950 font-bold text-2xl">
            {user?.name?.charAt(0) || 'T'}
          </div>
          <div>
            <Button variant="secondary" size="sm">Upload Photo</Button>
            <p className="text-xs text-navy-400 mt-1">JPG, PNG or GIF · Max 5MB</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div><label className="label">Full Name</label><input className="input-field" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} /></div>
          <div><label className="label">Email</label><input type="email" className="input-field" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} /></div>
          <div><label className="label">Phone</label><input type="tel" className="input-field" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+91 98765 43210" /></div>
          <div className="col-span-2"><label className="label">Bio</label><textarea className="textarea-field h-20" value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} placeholder="Tell fellow travelers about yourself..." /></div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="primary" onClick={handleSaveProfile}>{saved ? '✅ Saved!' : 'Save Changes'}</Button>
        </div>
      </motion.section>

      {/* Preferences */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6 space-y-5">
        <h2 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200">🎨 Preferences</h2>

        {/* Theme */}
        <div>
          <label className="label">Theme</label>
          <div className="flex gap-3">
            {(['light', 'dark'] as const).map(t => (
              <button key={t} onClick={() => { if (theme !== t) dispatch(toggleTheme()) }} className={`px-5 py-2.5 rounded-xl text-sm font-medium capitalize transition-all border ${theme === t ? 'border-gold-400 bg-gold-400/10 text-gold-500' : 'border-cream-300 dark:border-navy-700 text-navy-600 dark:text-navy-400'}`}>
                {t === 'light' ? '☀️' : '🌙'} {t}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div>
          <label className="label">Language</label>
          <div className="grid grid-cols-2 gap-2">
            {LANGUAGES.map(l => (
              <button key={l.code} onClick={() => dispatch(setLanguage(l.code))} className={`px-4 py-2.5 rounded-xl text-sm font-medium text-left transition-all border ${language === l.code ? 'border-gold-400 bg-gold-400/10 text-gold-500' : 'border-cream-300 dark:border-navy-700 text-navy-600 dark:text-navy-400 hover:border-gold-300'}`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Currency */}
        <div>
          <label className="label">Default Currency</label>
          <div className="grid grid-cols-2 gap-2">
            {CURRENCIES.map(c => (
              <button key={c.code} onClick={() => dispatch(setCurrency(c.code))} className={`px-4 py-2.5 rounded-xl text-sm font-medium text-left transition-all border flex items-center gap-2 ${currency === c.code ? 'border-gold-400 bg-gold-400/10 text-gold-500' : 'border-cream-300 dark:border-navy-700 text-navy-600 dark:text-navy-400 hover:border-gold-300'}`}>
                <span className="font-bold">{c.symbol}</span> {c.label}
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Notifications */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6 space-y-4">
        <h2 className="font-playfair text-xl font-bold text-navy-900 dark:text-cream-200">🔔 Notifications</h2>
        {([
          { key: 'email', label: 'Email Notifications', desc: 'General updates via email' },
          { key: 'deals', label: 'Exclusive Deals', desc: 'Be first to know about offers' },
          { key: 'bookingUpdates', label: 'Booking Updates', desc: 'Status changes for your bookings' },
          { key: 'newsletter', label: 'Weekly Newsletter', desc: 'Travel inspiration & tips' },
          { key: 'sms', label: 'SMS Alerts', desc: 'Important booking notifications' },
        ] as const).map(n => (
          <div key={n.key} className="flex items-center justify-between py-2 border-b border-cream-100 dark:border-navy-700 last:border-0">
            <div>
              <p className="font-medium text-navy-800 dark:text-cream-200 text-sm">{n.label}</p>
              <p className="text-xs text-navy-400">{n.desc}</p>
            </div>
            <button onClick={() => setNotifications(p => ({ ...p, [n.key]: !p[n.key] }))} className={`relative w-12 h-6 rounded-full transition-colors ${notifications[n.key] ? 'bg-gold-400' : 'bg-cream-300 dark:bg-navy-700'}`}>
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${notifications[n.key] ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
        ))}
      </motion.section>

      {/* Danger zone */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card p-6 border border-red-200 dark:border-red-900/40">
        <h2 className="font-playfair text-xl font-bold text-red-600 mb-4">⚠️ Account Actions</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="secondary" onClick={handleLogout}>🚪 Sign Out</Button>
          <Button variant="danger">Delete Account</Button>
        </div>
        <p className="text-xs text-navy-400 mt-3">Deleting your account is permanent and irreversible. All data will be lost.</p>
      </motion.section>
    </div>
  )
}
