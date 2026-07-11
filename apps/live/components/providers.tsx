'use client'

import React from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { AuthProvider, AuthContext, type AuthContextValue } from '@/contexts/auth-context'
import { TenantProvider } from '@/contexts/tenant-context'
import { queryClient } from '@/lib/query-client'

export function Providers({ children }: { children: React.ReactNode }) {
  const useMockAuth = process.env.NEXT_PUBLIC_MOCK_AUTH === 'true'

  return (
    <QueryClientProvider client={queryClient}>
      {useMockAuth ? (
        <MockAuthProvider>{children}</MockAuthProvider>
      ) : (
        <AuthProvider>
          <TenantProvider>
            {children}
            <Toaster position="top-right" />
          </TenantProvider>
        </AuthProvider>
      )}
    </QueryClientProvider>
  )
}

/**
 * Mock Auth Provider — For development without Supabase
 * Provides fake auth context to allow app to render
 */
function MockAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<any>(null)
  const [accessToken, setAccessToken] = React.useState<string | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    // Simulate loading initial session
    const timer = setTimeout(() => {
      const { MOCK_SESSION } = require('@/lib/mock-auth-manager')
      setUser(MOCK_SESSION.user)
      setAccessToken(MOCK_SESSION.accessToken)
      setIsLoading(false)
    }, 300)
    return () => clearTimeout(timer)
  }, [])

  const mockValue: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    isLoading,
    error: null,
    signIn: async () => {},
    signInWithCredentials: async () => {},
    signUp: async () => {},
    signOut: async () => {},
    accessToken,
  }

  return (
    <AuthContext.Provider value={mockValue}>
      <TenantProvider>
        {children}
        <Toaster position="top-right" />
      </TenantProvider>
    </AuthContext.Provider>
  )
}
