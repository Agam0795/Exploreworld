import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Itinerary, ItineraryActivity } from '../../constants/mockData';

interface ItineraryState {
  itineraries: Itinerary[];
  activeItinerary: Itinerary | null;
}

const initialState: ItineraryState = {
  itineraries: [],
  activeItinerary: null,
};

const itinerarySlice = createSlice({
  name: 'itinerary',
  initialState,
  reducers: {
    addItinerary(state, action: PayloadAction<Itinerary>) {
      state.itineraries.push(action.payload);
    },
    setActive(state, action: PayloadAction<Itinerary>) {
      state.activeItinerary = action.payload;
    },
    reorderActivity(
      state,
      action: PayloadAction<{
        itineraryId: string;
        dayId: string;
        from: number;
        to: number;
      }>,
    ) {
      const { itineraryId, dayId, from, to } = action.payload;
      const itin = state.itineraries.find(i => i.id === itineraryId);
      if (!itin) return;
      const day = itin.days.find(d => d.id === dayId);
      if (!day) return;
      const acts = [...day.activities];
      const [moved] = acts.splice(from, 1);
      acts.splice(to, 0, moved);
      day.activities = acts;

      if (state.activeItinerary?.id === itineraryId) {
        const activeDay = state.activeItinerary.days.find(d => d.id === dayId);
        if (activeDay) activeDay.activities = acts;
      }
    },
    addActivity(
      state,
      action: PayloadAction<{ itineraryId: string; dayId: string; activity: ItineraryActivity }>,
    ) {
      const { itineraryId, dayId, activity } = action.payload;
      const itin = state.itineraries.find(i => i.id === itineraryId);
      itin?.days.find(d => d.id === dayId)?.activities.push(activity);
    },
    removeActivity(
      state,
      action: PayloadAction<{ itineraryId: string; dayId: string; activityId: string }>,
    ) {
      const { itineraryId, dayId, activityId } = action.payload;
      const itin = state.itineraries.find(i => i.id === itineraryId);
      const day = itin?.days.find(d => d.id === dayId);
      if (day) day.activities = day.activities.filter(a => a.id !== activityId);
    },
  },
});

export const { addItinerary, setActive, reorderActivity, addActivity, removeActivity } =
  itinerarySlice.actions;
export default itinerarySlice.reducer;
