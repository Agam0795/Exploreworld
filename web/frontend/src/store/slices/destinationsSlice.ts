import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import type { Destination, DestinationFilters } from '../../types'
import { destinations as allDestinations } from '../../data/destinations'
import api from '../../lib/api'

// Load destinations from backend; fall back to static catalog if API is empty
export const fetchDestinations = createAsyncThunk('destinations/fetch', async () => {
  const res = await api.get('/destinations?limit=100')
  const items: Destination[] = res.data.data ?? res.data.items ?? []
  return items.length > 0 ? items : allDestinations
})

interface DestinationsState {
  items: Destination[]
  filtered: Destination[]
  selected: Destination | null
  filters: DestinationFilters
  loading: boolean
  error: string | null
  viewMode: 'grid' | 'list'
}

const initialState: DestinationsState = {
  items: allDestinations,
  filtered: allDestinations,
  selected: null,
  filters: {},
  loading: false,
  error: null,
  viewMode: 'grid',
}

function applyFilters(items: Destination[], filters: DestinationFilters): Destination[] {
  return items.filter(d => {
    if (filters.search && !d.name.toLowerCase().includes(filters.search.toLowerCase()) && !d.country.toLowerCase().includes(filters.search.toLowerCase()) && !d.city.toLowerCase().includes(filters.search.toLowerCase())) return false
    if (filters.country && !d.country.toLowerCase().includes(filters.country.toLowerCase())) return false
    if (filters.city && !d.city.toLowerCase().includes(filters.city.toLowerCase())) return false
    if (filters.budgetTier && d.budgetTier !== filters.budgetTier) return false
    if (filters.season && !d.bestSeason.includes(filters.season)) return false
    if (filters.rating && d.rating < filters.rating) return false
    if (filters.category && !d.category.includes(filters.category)) return false
    if (filters.mood && filters.mood.length > 0) {
      const moodMap: Record<string, string[]> = {
        adventure: ['Adventure', 'Mountain'],
        beach: ['Beach', 'Island'],
        cultural: ['Heritage', 'City', 'Spiritual'],
        wildlife: ['Nature'],
        romantic: ['Beach', 'Island', 'City'],
        spiritual: ['Spiritual', 'Heritage'],
        culinary: ['City', 'Heritage'],
        wellness: ['Beach', 'Nature'],
      }
      const matched = filters.mood.flatMap(m => moodMap[m.toLowerCase()] || [])
      if (matched.length > 0 && !d.category.some(c => matched.includes(c))) return false
    }
    return true
  })
}

const destinationsSlice = createSlice({
  name: 'destinations',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<DestinationFilters>) => {
      state.filters = { ...state.filters, ...action.payload }
      state.filtered = applyFilters(state.items, state.filters)
    },
    clearFilters: (state) => {
      state.filters = {}
      state.filtered = state.items
    },
    setSelected: (state, action: PayloadAction<Destination | null>) => { state.selected = action.payload },
    setViewMode: (state, action: PayloadAction<'grid' | 'list'>) => { state.viewMode = action.payload },
    setLoading: (state, action: PayloadAction<boolean>) => { state.loading = action.payload },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDestinations.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchDestinations.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
        state.filtered = applyFilters(action.payload, state.filters)
      })
      .addCase(fetchDestinations.rejected, (state) => { state.loading = false })
  },
})

export const { setFilters, clearFilters, setSelected, setViewMode, setLoading } = destinationsSlice.actions
export default destinationsSlice.reducer
