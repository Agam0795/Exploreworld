import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthState, User } from '../../types'

const savedUser = localStorage.getItem('ew_user')
const savedToken = localStorage.getItem('ew_token')

const initialState: AuthState = {
  user: savedUser ? JSON.parse(savedUser) : null,
  accessToken: savedToken || null,
  isAuthenticated: !!savedToken,
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: User; accessToken: string }>) => {
      state.user = action.payload.user
      state.accessToken = action.payload.accessToken
      state.isAuthenticated = true
      state.error = null
      localStorage.setItem('ew_user', JSON.stringify(action.payload.user))
      localStorage.setItem('ew_token', action.payload.accessToken)
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
        localStorage.setItem('ew_user', JSON.stringify(state.user))
      }
    },
    logout: (state) => {
      state.user = null
      state.accessToken = null
      state.isAuthenticated = false
      state.error = null
      localStorage.removeItem('ew_user')
      localStorage.removeItem('ew_token')
    },
    setLoading: (state, action: PayloadAction<boolean>) => { state.loading = action.payload },
    setError: (state, action: PayloadAction<string | null>) => { state.error = action.payload },
  },
})

export const { setCredentials, updateUser, logout, setLoading, setError } = authSlice.actions
export default authSlice.reducer
