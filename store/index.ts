import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import filesReducer from './filesSlice'
import noticesReducer from './noticesSlice'
import timetableReducer from './timetableSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    files: filesReducer,
    notices: noticesReducer,
    timetable: timetableReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
