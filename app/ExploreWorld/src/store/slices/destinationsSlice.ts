import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Destination } from '../../constants/mockData';

interface DestinationsState {
  all: Destination[];
  trending: Destination[];
  nearby: Destination[];
  featured: Destination[];
  wishlist: string[];
  selectedDestination: Destination | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: DestinationsState = {
  all: [],
  trending: [],
  nearby: [],
  featured: [],
  wishlist: [],
  selectedDestination: null,
  isLoading: false,
  error: null,
};

const destinationsSlice = createSlice({
  name: 'destinations',
  initialState,
  reducers: {
    setAll(state, action: PayloadAction<Destination[]>) {
      state.all = action.payload;
      state.trending = action.payload.filter(d => d.isTrending);
      state.featured = action.payload.filter(d => d.isFeatured);
    },
    setNearby(state, action: PayloadAction<Destination[]>) {
      state.nearby = action.payload;
    },
    setSelected(state, action: PayloadAction<Destination | null>) {
      state.selectedDestination = action.payload;
    },
    toggleWishlist(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.wishlist.includes(id)) {
        state.wishlist = state.wishlist.filter(w => w !== id);
      } else {
        state.wishlist.push(id);
      }
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const {
  setAll,
  setNearby,
  setSelected,
  toggleWishlist,
  setLoading,
  setError,
} = destinationsSlice.actions;
export default destinationsSlice.reducer;
