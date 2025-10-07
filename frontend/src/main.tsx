// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

import { routeTree } from './routeTree.gen'
import { AuthProvider } from './contexts/AuthContext'
import './styles.css'
import reportWebVitals from './reportWebVitals'

// Create a router
const router = createRouter({
  routeTree,
})

// Register router types
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Create a single QueryClient instance
const queryClient = new QueryClient()

// Mount the app
const root = ReactDOM.createRoot(document.getElementById('app')!)
root.render(
  <React.StrictMode>
    {/* ✅ React Query provider wraps everything */}
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
        {/* Optional devtools for debugging */}
        <ReactQueryDevtools initialIsOpen={false} />
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)

reportWebVitals()
