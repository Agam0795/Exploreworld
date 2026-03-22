import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  isOnboarded: boolean;
  preferences: string[];
}

const initialState: AuthState = {
  user: null,
  isLoading: true,
  error: null,
  isOnboarded: false,
  preferences: [],
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.isLoading = false;
    },
    setOnboarded(state, action: PayloadAction<boolean>) {
      state.isOnboarded = action.payload;
    },
    setPreferences(state, action: PayloadAction<string[]>) {
      state.preferences = action.payload;
    },
    clearAuth(state) {
      state.user = null;
      state.error = null;
    },
  },
});

export const { setUser, setLoading, setError, setOnboarded, setPreferences, clearAuth } = authSlice.actions;
export default authSlice.reducer;
