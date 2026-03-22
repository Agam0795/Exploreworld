import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { JournalEntry } from '../../constants/mockData';

interface JournalState {
  entries: JournalEntry[];
  activeEntry: JournalEntry | null;
}

const initialState: JournalState = {
  entries: [],
  activeEntry: null,
};

const journalSlice = createSlice({
  name: 'journal',
  initialState,
  reducers: {
    setEntries(state, action: PayloadAction<JournalEntry[]>) {
      state.entries = action.payload;
    },
    addEntry(state, action: PayloadAction<JournalEntry>) {
      state.entries.unshift(action.payload);
    },
    updateEntry(state, action: PayloadAction<JournalEntry>) {
      const idx = state.entries.findIndex(e => e.id === action.payload.id);
      if (idx !== -1) state.entries[idx] = action.payload;
    },
    deleteEntry(state, action: PayloadAction<string>) {
      state.entries = state.entries.filter(e => e.id !== action.payload);
    },
    setActiveEntry(state, action: PayloadAction<JournalEntry | null>) {
      state.activeEntry = action.payload;
    },
  },
});

export const { setEntries, addEntry, updateEntry, deleteEntry, setActiveEntry } =
  journalSlice.actions;
export default journalSlice.reducer;
