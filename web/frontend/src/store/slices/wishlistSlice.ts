import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { WishlistItem, Destination, Hotel, Monument } from '../../types'

interface WishlistState { items: WishlistItem[] }

const initialState: WishlistState = { items: [] }

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    addToWishlist: (state, action: PayloadAction<{ type: 'destination' | 'hotel' | 'monument'; item: Destination | Hotel | Monument }>) => {
      const exists = state.items.find(w => w.id === action.payload.item._id)
      if (!exists) {
        state.items.push({ id: action.payload.item._id, type: action.payload.type, item: action.payload.item, addedAt: new Date().toISOString() })
      }
    },
    removeFromWishlist: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(w => w.id !== action.payload)
    },
    clearWishlist: (state) => { state.items = [] },
    setItems: (state, action: PayloadAction<WishlistItem[]>) => { state.items = action.payload },
  },
})

export const { addToWishlist, removeFromWishlist, clearWishlist, setItems } = wishlistSlice.actions
export default wishlistSlice.reducer
