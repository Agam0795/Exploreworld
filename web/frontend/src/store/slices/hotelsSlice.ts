import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import type { Hotel, HotelFilters } from '../../types'
import { hotels as allHotels } from '../../data/hotels'
import api from '../../lib/api'

export const fetchHotels = createAsyncThunk('hotels/fetch', async () => {
  const res = await api.get('/hotels?limit=100')
  const items: Hotel[] = res.data.data ?? res.data.items ?? []
  return items.length > 0 ? items : allHotels
})

interface HotelsState {
  items: Hotel[]
  filtered: Hotel[]
  selected: Hotel | null
  filters: HotelFilters
  loading: boolean
  error: string | null
}

const initialState: HotelsState = {
  items: allHotels,
  filtered: allHotels,
  selected: null,
  filters: {},
  loading: false,
  error: null,
}

const hotelsSlice = createSlice({
  name: 'hotels',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<HotelFilters>) => {
      state.filters = { ...state.filters, ...action.payload }
      state.filtered = state.items.filter(h => {
        const f = state.filters
        if (f.city && !h.city.toLowerCase().includes(f.city.toLowerCase())) return false
        if (f.minPrice && h.pricePerNight < f.minPrice) return false
        if (f.maxPrice && h.pricePerNight > f.maxPrice) return false
        if (f.starRating && f.starRating.length > 0 && !f.starRating.includes(h.starRating)) return false
        if (f.search && !h.name.toLowerCase().includes(f.search.toLowerCase())) return false
        return true
      })
    },
    clearFilters: (state) => { state.filters = {}; state.filtered = state.items },
    setSelected: (state, action: PayloadAction<Hotel | null>) => { state.selected = action.payload },
    setLoading: (state, action: PayloadAction<boolean>) => { state.loading = action.payload },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, (state) => { state.loading = true })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
        state.filtered = action.payload
      })
      .addCase(fetchHotels.rejected, (state) => { state.loading = false })
  },
})

export const { setFilters, clearFilters, setSelected, setLoading } = hotelsSlice.actions
export default hotelsSlice.reducer
