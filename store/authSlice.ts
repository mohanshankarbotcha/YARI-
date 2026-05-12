import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from './index'
import api from '@/lib/api'

interface User {
  id: string
  name: string
  role: 'student' | 'admin'
  studentId?: string
  createdAt?: string
}

interface AuthState {
  user: User | null
  token: string | null
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('yari_token') : null,
  loading: false,
  error: null,
}

// ── FIX: Real API login ────────────────────────────────────────────
export const loginUser = createAsyncThunk(
  'auth/login',
  async (
    { id, password, role }: { id: string; password: string; role: 'student' | 'admin' },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post('/auth/login', { id, password, role })
      const { token, user } = response.data.data
      localStorage.setItem('yari_token', token)
      return { user, token }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed'
      return rejectWithValue(message)
    }
  }
)

// ── FIX: Real API logout ───────────────────────────────────────────
export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await api.post('/auth/logout')
  } catch (_) {
    // Even if API call fails, clear local session
  }
  localStorage.removeItem('yari_token')
  return null
})

// ── FIX: Real API profile rehydration ─────────────────────────────
export const rehydrateAuth = createAsyncThunk(
  'auth/rehydrate',
  async (_, { rejectWithValue }) => {
    const token = localStorage.getItem('yari_token')
    if (!token) return rejectWithValue('No token found')
    try {
      const response = await api.get('/auth/profile')
      return { user: response.data.data, token }
    } catch (_) {
      localStorage.removeItem('yari_token')
      return rejectWithValue('Session expired')
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user
        state.token = action.payload.token
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.token = null
      })
      .addCase(rehydrateAuth.fulfilled, (state, action) => {
        state.user = action.payload.user
        state.token = action.payload.token
      })
      .addCase(rehydrateAuth.rejected, (state) => {
        state.user = null
        state.token = null
      })
  },
})

export const { clearError } = authSlice.actions

export const selectUser        = (state: RootState) => state.auth.user
export const selectToken       = (state: RootState) => state.auth.token
export const selectIsLoggedIn  = (state: RootState) => !!state.auth.token
export const selectIsAdmin     = (state: RootState) => state.auth.user?.role === 'admin'
export const selectAuthLoading = (state: RootState) => state.auth.loading
export const selectAuthError   = (state: RootState) => state.auth.error

export default authSlice.reducer
