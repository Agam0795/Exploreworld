import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import destinationsReducer from './slices/destinationsSlice';
import bookingsReducer from './slices/bookingsSlice';
import itineraryReducer from './slices/itinerarySlice';
import journalReducer from './slices/journalSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth:         authReducer,
    destinations: destinationsReducer,
    bookings:     bookingsReducer,
    itinerary:    itineraryReducer,
    journal:      journalReducer,
    ui:           uiReducer,
  },
  middleware: getDefault => getDefault({ serializableCheck: false }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
