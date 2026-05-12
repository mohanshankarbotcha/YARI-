'use client'

import { Provider } from 'react-redux'
import { store } from '@/store'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import { rehydrateAuth } from '@/store/authSlice'

function AuthRehydrator({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    store.dispatch(rehydrateAuth())
  }, [])
  
  return <>{children}</>
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthRehydrator>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1a1a2e',
              color: '#fff',
              border: '1px solid #e91e8c',
            },
            duration: 3000,
          }}
        />
      </AuthRehydrator>
    </Provider>
  )
}
