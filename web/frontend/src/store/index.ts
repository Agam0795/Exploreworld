import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import uiReducer from './slices/uiSlice'
import destinationsReducer from './slices/destinationsSlice'
import hotelsReducer from './slices/hotelsSlice'
import transportReducer from './slices/transportSlice'
import guidesReducer from './slices/guidesSlice'
import itineraryReducer from './slices/itinerarySlice'
import wishlistReducer from './slices/wishlistSlice'
import bookingsReducer from './slices/bookingsSlice'
import selectionReducer from './slices/selectionSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    destinations: destinationsReducer,
    hotels: hotelsReducer,
    transport: transportReducer,
    guides: guidesReducer,
    itinerary: itineraryReducer,
    wishlist: wishlistReducer,
    bookings: bookingsReducer,
    selection: selectionReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
})

store.subscribe(() => {
  const state = store.getState()
  if (state.auth.isAuthenticated && state.auth.user) {
    localStorage.setItem(`ew_wishlist_${state.auth.user._id}`, JSON.stringify(state.wishlist.items))
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
