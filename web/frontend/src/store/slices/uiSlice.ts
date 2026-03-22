import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import type { UIState, Notification } from '../../types'
import api from '../../lib/api'

export const fetchNotifications = createAsyncThunk('ui/fetchNotifications', async () => {
  const res = await api.get('/notifications')
  return (res.data.data ?? []) as Notification[]
})

const savedTheme = (localStorage.getItem('ew_theme') as 'light' | 'dark') || 'dark'
const savedLang = localStorage.getItem('ew_lang') || 'en'
const savedCurrency = localStorage.getItem('ew_currency') || 'INR'

// Apply theme to document on load
document.documentElement.classList.toggle('dark', savedTheme === 'dark')
document.documentElement.classList.toggle('light', savedTheme === 'light')

const initialState: UIState = {
  theme: savedTheme,
  language: savedLang,
  currency: savedCurrency,
  sidebarOpen: false,
  mobileMenuOpen: false,
  notifications: [],
  unreadCount: 0,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark'
      localStorage.setItem('ew_theme', state.theme)
      document.documentElement.classList.toggle('dark', state.theme === 'dark')
      document.documentElement.classList.toggle('light', state.theme === 'light')
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload
      localStorage.setItem('ew_lang', action.payload)
    },
    setCurrency: (state, action: PayloadAction<string>) => {
      state.currency = action.payload
      localStorage.setItem('ew_currency', action.payload)
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => { state.sidebarOpen = action.payload },
    setMobileMenuOpen: (state, action: PayloadAction<boolean>) => { state.mobileMenuOpen = action.payload },
    markNotificationRead: (state, action: PayloadAction<string>) => {
      const n = state.notifications.find(n => n._id === action.payload)
      if (n) { n.read = true; state.unreadCount = Math.max(0, state.unreadCount - 1) }
    },
    markAllRead: (state) => {
      state.notifications.forEach(n => n.read = true)
      state.unreadCount = 0
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchNotifications.fulfilled, (state, action) => {
      state.notifications = action.payload
      state.unreadCount = action.payload.filter((n: Notification) => !n.read).length
    })
  },
})

export const { toggleTheme, setLanguage, setCurrency, setSidebarOpen, setMobileMenuOpen, markNotificationRead, markAllRead } = uiSlice.actions
export default uiSlice.reducer
