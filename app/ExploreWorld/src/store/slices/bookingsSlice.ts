import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { bookingsApi } from '../../services/api/backendApi';

export interface Booking {
  id: string;
  type?: 'hotel' | 'flight' | 'train' | 'bus' | 'cab';
  name?: string;
  bookingRef?: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  date?: string;
  amount?: number;
  currency?: string;
  details?: Record<string, any>;
  qrData: string;
  // Extended hotel/transport booking fields
  hotelId?: string;
  hotelName?: string;
  roomType?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  totalAmount?: number;
  createdAt?: string;
}

interface BookingsState {
  bookings: Booking[];
  activeBooking: Booking | null;
  isLoading: boolean;
  checkIn: string | null;
  checkOut: string | null;
  guests: number;
}

const initialState: BookingsState = {
  bookings: [],
  activeBooking: null,
  isLoading: false,
  checkIn: null,
  checkOut: null,
  guests: 2,
};

// ── Map backend booking shape → local Booking shape ──────────────────────────
function fromBackend(b: any): Booking {
  return {
    id: b._id ?? b.id,
    type: b.type,
    hotelName: b.itemName,
    hotelId: b.itemId,
    roomType: b.roomType,
    checkIn: b.checkIn,
    checkOut: b.checkOut,
    guests: b.guests,
    totalAmount: b.totalPrice,
    currency: b.currency,
    status: b.status === 'completed' ? 'confirmed' : b.status,
    qrData: b.bookingRef ?? JSON.stringify({ bookingId: b._id ?? b.id }),
    createdAt: b.createdAt,
  };
}

// ── Async thunks ──────────────────────────────────────────────────────────────
export const fetchBookings = createAsyncThunk('bookings/fetchAll', async () => {
  const res = await bookingsApi.fetchAll();
  return (res.data ?? []).map(fromBackend);
});

export const createBookingAsync = createAsyncThunk(
  'bookings/create',
  async (payload: Parameters<typeof bookingsApi.create>[0]) => {
    const res = await bookingsApi.create(payload);
    return fromBackend(res.data);
  },
);

export const cancelBookingAsync = createAsyncThunk(
  'bookings/cancel',
  async (bookingId: string) => {
    const res = await bookingsApi.cancel(bookingId);
    return fromBackend(res.data);
  },
);

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    // Kept as offline fallback (used when user is not authenticated)
    addBooking(state, action: PayloadAction<Booking>) {
      state.bookings.unshift(action.payload);
    },
    setActiveBooking(state, action: PayloadAction<Booking | null>) {
      state.activeBooking = action.payload;
    },
    setDates(state, action: PayloadAction<{ checkIn: string; checkOut: string }>) {
      state.checkIn = action.payload.checkIn;
      state.checkOut = action.payload.checkOut;
    },
    setGuests(state, action: PayloadAction<number>) {
      state.guests = action.payload;
    },
    cancelBooking(state, action: PayloadAction<string>) {
      const booking = state.bookings.find(b => b.id === action.payload);
      if (booking) booking.status = 'cancelled';
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    clearBookings(state) {
      state.bookings = [];
    },
  },
  extraReducers(builder) {
    // fetchBookings
    builder
      .addCase(fetchBookings.pending, (state) => { state.isLoading = true })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bookings = action.payload;
      })
      .addCase(fetchBookings.rejected, (state) => { state.isLoading = false });

    // createBookingAsync
    builder
      .addCase(createBookingAsync.pending, (state) => { state.isLoading = true })
      .addCase(createBookingAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bookings.unshift(action.payload);
      })
      .addCase(createBookingAsync.rejected, (state) => { state.isLoading = false });

    // cancelBookingAsync
    builder.addCase(cancelBookingAsync.fulfilled, (state, action) => {
      const idx = state.bookings.findIndex(b => b.id === action.payload.id);
      if (idx !== -1) state.bookings[idx] = action.payload;
    });
  },
});

export const { addBooking, setActiveBooking, setDates, setGuests, cancelBooking, setLoading, clearBookings } =
  bookingsSlice.actions;
export default bookingsSlice.reducer;
