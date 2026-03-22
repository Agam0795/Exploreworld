import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import type { Transport, TransportFilters } from '../../types'
import { transports as allTransports } from '../../data/transport'
import api from '../../lib/api'

export const fetchTransports = createAsyncThunk('transport/fetch', async () => {
  const res = await api.get('/transport?limit=100')
  const items: Transport[] = res.data.data ?? res.data.items ?? []
  return items.length > 0 ? items : allTransports
})

interface TransportState {
  items: Transport[]
  results: Transport[]
  filters: TransportFilters
  loading: boolean
}

const initialState: TransportState = {
  items: allTransports,
  results: [],
  filters: {},
  loading: false,
}

const transportSlice = createSlice({
  name: 'transport',
  initialState,
  reducers: {
    search: (state, action: PayloadAction<TransportFilters>) => {
      state.filters = action.payload
      state.loading = true
      let r = state.items
      if (action.payload.type) r = r.filter(t => t.type === action.payload.type)
      if (action.payload.from) r = r.filter(t => t.from.toLowerCase().includes(action.payload.from!.toLowerCase()))
      if (action.payload.to) r = r.filter(t => t.to.toLowerCase().includes(action.payload.to!.toLowerCase()))
      if (action.payload.sortBy === 'price') r = [...r].sort((a, b) => a.price - b.price)
      if (action.payload.sortBy === 'duration') r = [...r].sort((a, b) => a.duration.localeCompare(b.duration))
      state.results = r
      state.loading = false
    },
    clearResults: (state) => { state.results = []; state.filters = {} },
    setLoading: (state, action: PayloadAction<boolean>) => { state.loading = action.payload },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransports.pending, (state) => { state.loading = true })
      .addCase(fetchTransports.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
        state.results = []
      })
      .addCase(fetchTransports.rejected, (state) => { state.loading = false })
  },
})

export const { search, clearResults, setLoading } = transportSlice.actions
export default transportSlice.reducer
