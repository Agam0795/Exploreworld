import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import type { Booking, BookingDetails } from '../../types'
import api from '../../lib/api'

interface BookingsState {
  items: Booking[]
  loading: boolean
  error: string | null
}

// Fetch real bookings for the authenticated user
export const fetchBookings = createAsyncThunk('bookings/fetch', async () => {
  const res = await api.get('/bookings')
  return (res.data.data ?? []) as Booking[]
})

// Create a booking via backend and persist it
export const createBookingAsync = createAsyncThunk('bookings/create', async (payload: {
  type: string; itemId?: string; itemName?: string; checkIn?: string; checkOut?: string
  guests?: number; totalPrice: number; currency: string; details?: Partial<BookingDetails>
  travelDate?: string
}) => {
  const body = {
    type: payload.type,
    itemId: payload.itemId || payload.details?.guideId || 'unknown',
    itemName: payload.itemName || payload.details?.itemName || '',
    checkIn: payload.checkIn || payload.details?.checkIn,
    checkOut: payload.checkOut || payload.details?.checkOut,
    guests: payload.guests || payload.details?.guests || 1,
    totalPrice: payload.totalPrice,
    currency: payload.currency,
  }
  const res = await api.post('/bookings', body)
  return res.data.data as Booking
})

// Cancel a booking via backend
export const cancelBookingAsync = createAsyncThunk('bookings/cancel', async (id: string) => {
  await api.patch(`/bookings/${id}/cancel`)
  return id
})

const initialState: BookingsState = {
  items: [],
  loading: false,
  error: null,
}

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    // Keep synchronous addBooking for offline/guest fallback
    addBooking: (state, action: PayloadAction<{
      type: string; status?: string; itemId?: string; itemName?: string; image?: string
      startDate?: string; endDate?: string; guests?: number; totalPrice: number
      currency: string; details?: Partial<BookingDetails>; userId?: string; travelDate?: string
    }>) => {
      const p = action.payload
      const newBooking: Booking = {
        _id: `b${Date.now()}`,
        userId: p.userId || 'local',
        type: p.type as Booking['type'],
        status: (p.status || 'confirmed') as Booking['status'],
        details: {
          itemName: p.itemName || p.details?.itemName || '',
          itemImage: p.image || p.details?.itemImage,
          checkIn: p.startDate || p.details?.checkIn,
          checkOut: p.endDate || p.details?.checkOut,
          guests: p.guests || p.details?.guests,
          ...p.details,
        } as BookingDetails,
        totalPrice: p.totalPrice,
        currency: p.currency,
        bookingRef: `EW-${p.type.toUpperCase().slice(0, 3)}-${Date.now().toString().slice(-8)}`,
        createdAt: new Date().toISOString(),
        travelDate: p.startDate || p.travelDate || new Date().toISOString().split('T')[0],
      }
      state.items.unshift(newBooking)
    },
    cancelBooking: (state, action: PayloadAction<string>) => {
      const b = state.items.find(b => b._id === action.payload)
      if (b) b.status = 'cancelled'
    },
    setLoading: (state, action: PayloadAction<boolean>) => { state.loading = action.payload },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBookings.pending, (state) => { state.loading = true })
      .addCase(fetchBookings.fulfilled, (state, action) => { state.loading = false; state.items = action.payload })
      .addCase(fetchBookings.rejected, (state) => { state.loading = false })
      .addCase(createBookingAsync.fulfilled, (state, action) => { state.items.unshift(action.payload) })
      .addCase(cancelBookingAsync.fulfilled, (state, action) => {
        const b = state.items.find(b => b._id === action.payload)
        if (b) b.status = 'cancelled'
      })
  },
})

export const { addBooking, cancelBooking, setLoading } = bookingsSlice.actions
export default bookingsSlice.reducer
