import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import type { RootState } from './index'
import api from '@/lib/api'

export interface Notice {
  _id: string
  title: string
  body: string
  createdAt: string
  attachment?: string
  attachmentName?: string
}

interface NoticesState {
  items: Notice[]
  loading: boolean
  error: string | null
}

const initialState: NoticesState = {
  items: [],
  loading: false,
  error: null,
}

// ── FIX: fetchNotices calls real backend ───────────────────────────
export const fetchNotices = createAsyncThunk(
  'notices/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/notices')
      return response.data.data as Notice[]
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notices')
    }
  }
)

// ── FIX: createNotice sends real data to backend ──────────────────
export const createNotice = createAsyncThunk(
  'notices/create',
  async (data: Omit<Notice, '_id' | 'createdAt'>, { rejectWithValue }) => {
    try {
      const response = await api.post('/notices', data)
      return response.data.data as Notice
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create notice')
    }
  }
)

// ── FIX: updateNotice persists to backend ─────────────────────────
export const updateNotice = createAsyncThunk(
  'notices/update',
  async ({ id, data }: { id: string; data: Partial<Notice> }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/notices/${id}`, data)
      return { id, data: response.data.data as Notice }
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update notice')
    }
  }
)

// ── FIX: deleteNotice calls real backend ──────────────────────────
export const deleteNotice = createAsyncThunk(
  'notices/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/notices/${id}`)
      return id
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete notice')
    }
  }
)

const noticesSlice = createSlice({
  name: 'notices',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotices.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchNotices.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchNotices.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      .addCase(createNotice.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
      })
      .addCase(updateNotice.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item._id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload.data
        }
      })
      .addCase(deleteNotice.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item._id !== action.payload)
      })
  },
})

export const selectNotices        = (state: RootState) => state.notices.items
export const selectNoticesLoading = (state: RootState) => state.notices.loading

export default noticesSlice.reducer
