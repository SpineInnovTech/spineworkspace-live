'use client'

import React, { createContext, useContext, ReactNode } from 'react'

export interface MockUser {
  id: string
  name: string
  email: string
  avatar: string
}

interface AuthContextType {
  user: MockUser | null
  signIn: (email: string, password: string) => Promise<{ error?: string }>
  signUp: (name: string, email: string, password: string) => Promise<{ error?: string }>
  signOut: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const STORAGE_KEY = 'iw-mock-user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = React.useState<MockUser | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        try {
          setUser(JSON.parse(stored))
        } catch {
          // ignore
        }
      }
    }
    setIsLoading(false)
  }, [])

  const signIn = async (email: string, _password: string): Promise<{ error?: string }> => {
    // Mock: accept any email/password, create user from email
    await new Promise((r) => setTimeout(r, 800))
    const name = email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    const mockUser: MockUser = {
      id: `user-${Date.now()}`,
      name,
      email,
      avatar: name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase(),
    }
    setUser(mockUser)
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mockUser))
    }
    return {}
  }

  const signUp = async (name: string, email: string, _password: string): Promise<{ error?: string }> => {
    await new Promise((r) => setTimeout(r, 1000))
    const mockUser: MockUser = {
      id: `user-${Date.now()}`,
      name,
      email,
      avatar: name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase(),
    }
    setUser(mockUser)
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mockUser))
    }
    return {}
  }

  const signOut = () => {
    setUser(null)
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem('role-projection')
    }
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signUp, signOut, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    if (typeof window !== "undefined" && (window as any).__WORKBENCH_QA_MODE__) {
      return {
        user: { id: "qa-user", email: "qa@spineworkspace.com", name: "Visual QA" },
        signIn: async () => {},
        signUp: async () => {},
        signOut: async () => {},
        isLoading: false,
      };
    }
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
