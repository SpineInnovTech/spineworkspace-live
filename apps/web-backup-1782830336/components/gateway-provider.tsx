'use client'

import { useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'
import { initializeGateway } from '@/lib'

export function GatewayProvider({ children }: { children: React.ReactNode }) {
  const { getToken } = useAuth()

  useEffect(() => {
    const setupGateway = async () => {
      try {
        const token = await getToken()
        
        // Initialize Gateway SDK with Clerk token
        initializeGateway({
          baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333',
          projectId: process.env.NEXT_PUBLIC_PROJECT_ID || 'default',
          sessionToken: token || undefined,
        })
        
        console.log('[v0] Gateway SDK initialized')
      } catch (error) {
        console.log('[v0] Gateway initialization failed:', error)
        // Still initialize with basic config for fallback
        initializeGateway({
          baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333',
          projectId: process.env.NEXT_PUBLIC_PROJECT_ID || 'default',
        })
      }
    }

    setupGateway()
  }, [getToken])

  return <>{children}</>
}
