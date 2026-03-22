import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type SelectionType = 'monument' | 'hotel' | 'transport' | 'guide' | 'destination'

export interface SelectedItem {
  id: string
  type: SelectionType
  name: string
  image?: string
  price: number       // base price per unit (INR)
  unit: string        // 'entry' | 'night' | 'trip' | 'day' | 'visit'
  quantity: number    // nights / days / people etc.
  location?: string
}

interface SelectionState {
  items: SelectedItem[]
}

const initialState: SelectionState = { items: [] }

const selectionSlice = createSlice({
  name: 'selection',
  initialState,
  reducers: {
    toggleItem(state, action: PayloadAction<Omit<SelectedItem, 'quantity'>>) {
      const idx = state.items.findIndex(i => i.id === action.payload.id && i.type === action.payload.type)
      if (idx >= 0) {
        state.items.splice(idx, 1)
      } else {
        state.items.push({ ...action.payload, quantity: 1 })
      }
    },
    setQuantity(state, action: PayloadAction<{ id: string; type: SelectionType; quantity: number }>) {
      const item = state.items.find(i => i.id === action.payload.id && i.type === action.payload.type)
      if (item) item.quantity = Math.max(1, action.payload.quantity)
    },
    removeItem(state, action: PayloadAction<{ id: string; type: SelectionType }>) {
      state.items = state.items.filter(i => !(i.id === action.payload.id && i.type === action.payload.type))
    },
    clearSelection(state) {
      state.items = []
    },
  },
})

export const { toggleItem, setQuantity, removeItem, clearSelection } = selectionSlice.actions
export default selectionSlice.reducer

// Selector helpers
export const selectTotal = (items: SelectedItem[]) =>
  items.reduce((sum, i) => sum + i.price * i.quantity, 0)

export const isSelected = (items: SelectedItem[], id: string, type: SelectionType) =>
  items.some(i => i.id === id && i.type === type)
