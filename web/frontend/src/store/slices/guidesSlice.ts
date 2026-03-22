import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import type { Guide, GuideFilters } from '../../types'
import { guides as allGuides } from '../../data/guides'
import api from '../../lib/api'

export const fetchGuides = createAsyncThunk('guides/fetch', async () => {
  const res = await api.get('/guides?limit=100')
  const items: Guide[] = res.data.data ?? res.data.items ?? []
  return items.length > 0 ? items : allGuides
})

interface GuidesState { items: Guide[], filtered: Guide[], filters: GuideFilters, loading: boolean }

const initialState: GuidesState = { items: allGuides, filtered: allGuides, filters: {}, loading: false }

const guidesSlice = createSlice({
  name: 'guides',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<GuideFilters>) => {
      state.filters = { ...state.filters, ...action.payload }
      state.filtered = state.items.filter(g => {
        const f = state.filters
        if (f.city && !g.city.toLowerCase().includes(f.city.toLowerCase())) return false
        if (f.languages?.length && !f.languages.some(l => g.languages.includes(l))) return false
        if (f.specialty?.length && !f.specialty.some(s => g.specialty.includes(s))) return false
        if (f.minRating && g.rating < f.minRating) return false
        if (f.minPrice && g.pricePerDay < f.minPrice) return false
        if (f.maxPrice && g.pricePerDay > f.maxPrice) return false
        return true
      })
    },
    clearFilters: (state) => { state.filters = {}; state.filtered = state.items },
    setLoading: (state, action: PayloadAction<boolean>) => { state.loading = action.payload },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGuides.pending, (state) => { state.loading = true })
      .addCase(fetchGuides.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
        state.filtered = action.payload
      })
      .addCase(fetchGuides.rejected, (state) => { state.loading = false })
  },
})

export const { setFilters, clearFilters, setLoading } = guidesSlice.actions
export default guidesSlice.reducer
