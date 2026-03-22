import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  isOffline: boolean;
  activeTab: string;
  toastMessage: string | null;
  toastType: 'success' | 'error' | 'info' | null;
  isSearchExpanded: boolean;
  mapCategory: string;
}

const initialState: UIState = {
  isOffline: false,
  activeTab: 'Home',
  toastMessage: null,
  toastType: null,
  isSearchExpanded: false,
  mapCategory: 'all',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setOffline(state, action: PayloadAction<boolean>) {
      state.isOffline = action.payload;
    },
    setActiveTab(state, action: PayloadAction<string>) {
      state.activeTab = action.payload;
    },
    showToast(
      state,
      action: PayloadAction<{ message: string; type: 'success' | 'error' | 'info' }>,
    ) {
      state.toastMessage = action.payload.message;
      state.toastType = action.payload.type;
    },
    clearToast(state) {
      state.toastMessage = null;
      state.toastType = null;
    },
    setSearchExpanded(state, action: PayloadAction<boolean>) {
      state.isSearchExpanded = action.payload;
    },
    setMapCategory(state, action: PayloadAction<string>) {
      state.mapCategory = action.payload;
    },
  },
});

export const {
  setOffline,
  setActiveTab,
  showToast,
  clearToast,
  setSearchExpanded,
  setMapCategory,
} = uiSlice.actions;
export default uiSlice.reducer;
