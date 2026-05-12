import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from './index'
import api from '@/lib/api'

export interface FileItem {
  _id: string
  name: string
  subject: string
  category?: string
  section: 'answer-scripts' | 'crt'
  uploadedAt: string
  size: number
  sizeLabel: string
  type: string
}

interface FilesState {
  items: FileItem[]
  loading: boolean
  error: string | null
  uploadProgress: number
}

const initialState: FilesState = {
  items: [],
  loading: false,
  error: null,
  uploadProgress: 0,
}

// ── FIX 1: fetchFiles now calls real backend ───────────────────────
export const fetchFiles = createAsyncThunk(
  'files/fetch',
  async (section: 'answer-scripts' | 'crt', { rejectWithValue }) => {
    try {
      const response = await api.get(`/files?section=${section}`)
      return response.data.data as FileItem[]
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch files')
    }
  }
)

// ── FIX 2: uploadFile now sends real multipart FormData to backend ──
export const uploadFile = createAsyncThunk(
  'files/upload',
  async (
    { formData, onProgress }: { formData: FormData; onProgress?: (p: number) => void },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const response = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (event.total) {
            const percent = Math.round((event.loaded / event.total) * 100)
            dispatch(setUploadProgress(percent))
            onProgress?.(percent)
          }
        },
      })
      dispatch(setUploadProgress(0))
      return response.data.data as FileItem
    } catch (error: any) {
      dispatch(setUploadProgress(0))
      return rejectWithValue(error.response?.data?.message || 'Upload failed')
    }
  }
)

// ── FIX 3: deleteFile calls real backend ───────────────────────────
export const deleteFile = createAsyncThunk(
  'files/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/files/${id}`)
      return id
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Delete failed')
    }
  }
)

// ── FIX 4: updateFile calls real backend ──────────────────────────
export const updateFile = createAsyncThunk(
  'files/update',
  async (
    { id, data }: { id: string; data: Partial<FileItem> },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.put(`/files/${id}`, data)
      return { id, data: response.data.data as FileItem }
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Update failed')
    }
  }
)

const filesSlice = createSlice({
  name: 'files',
  initialState,
  reducers: {
    setUploadProgress: (state, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload
    },
    clearFiles: (state) => {
      state.items = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFiles.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchFiles.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchFiles.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
        state.uploadProgress = 0
      })
      .addCase(uploadFile.rejected, (state) => {
        state.uploadProgress = 0
      })
      .addCase(deleteFile.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item._id !== action.payload)
      })
      .addCase(updateFile.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item._id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload.data
        }
      })
  },
})

export const { setUploadProgress, clearFiles } = filesSlice.actions

export const selectFiles          = (state: RootState) => state.files.items
export const selectFilesLoading   = (state: RootState) => state.files.loading
export const selectUploadProgress = (state: RootState) => state.files.uploadProgress

export default filesSlice.reducer
