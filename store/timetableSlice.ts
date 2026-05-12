import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from './index'
import api from '@/lib/api'

interface TimetableState {
  data: string[][]
  loading: boolean
  dirty: boolean
  error: string | null
}

const initialState: TimetableState = {
  data: [],
  loading: false,
  dirty: false,
  error: null,
}

// ── FIX: fetchTimetable calls real backend ─────────────────────────
export const fetchTimetable = createAsyncThunk(
  'timetable/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/timetable')
      return response.data.data as string[][]
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch timetable')
    }
  }
)

// ── FIX: saveTimetable persists to backend ─────────────────────────
export const saveTimetable = createAsyncThunk(
  'timetable/save',
  async (data: string[][], { rejectWithValue }) => {
    try {
      const response = await api.put('/timetable', { data })
      return response.data.data as string[][]
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to save timetable')
    }
  }
)

const timetableSlice = createSlice({
  name: 'timetable',
  initialState,
  reducers: {
    updateCell: (
      state,
      action: PayloadAction<{ row: number; col: number; value: string }>
    ) => {
      const { row, col, value } = action.payload
      if (state.data[row]) {
        state.data[row][col] = value
        state.dirty = true
      }
    },
    resetDirty: (state) => {
      state.dirty = false
    },
    resetTimetable: (state) => {
      state.data = state.data.map((row) => [row[0], '', '', '', '', '', ''])
      state.dirty = true
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTimetable.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTimetable.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchTimetable.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      .addCase(saveTimetable.fulfilled, (state, action) => {
        state.data = action.payload
        state.dirty = false
      })
  },
})

export const { updateCell, resetDirty, resetTimetable } = timetableSlice.actions

export const selectTimetable        = (state: RootState) => state.timetable.data
export const selectTimetableLoading = (state: RootState) => state.timetable.loading
export const selectTimetableDirty   = (state: RootState) => state.timetable.dirty

export default timetableSlice.reducer
