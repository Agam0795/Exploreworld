import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Itinerary } from '../../types'

interface ItineraryState {
  current: Itinerary | null
  saved: Itinerary[]
  generating: boolean
  generationStep: number
}

const initialState: ItineraryState = {
  current: null,
  saved: [],
  generating: false,
  generationStep: 0,
}

const itinerarySlice = createSlice({
  name: 'itinerary',
  initialState,
  reducers: {
    setCurrent: (state, action: PayloadAction<Itinerary | null>) => { state.current = action.payload },
    saveItinerary: (state, action: PayloadAction<Itinerary>) => {
      const exists = state.saved.findIndex(i => i._id === action.payload._id)
      if (exists >= 0) state.saved[exists] = action.payload
      else state.saved.push({ ...action.payload, _id: `itin_${Date.now()}`, createdAt: new Date().toISOString() })
    },
    removeItinerary: (state, action: PayloadAction<string>) => {
      state.saved = state.saved.filter(i => i._id !== action.payload)
    },
    setGenerating: (state, action: PayloadAction<boolean>) => { state.generating = action.payload },
    setGenerationStep: (state, action: PayloadAction<number>) => { state.generationStep = action.payload },
  },
})

export const { setCurrent, saveItinerary, removeItinerary, setGenerating, setGenerationStep } = itinerarySlice.actions
export default itinerarySlice.reducer
