'use client'

import { useEffect } from 'react'
import { useUser } from '@stackframe/stack'
import { initializeGateway } from '@/lib'

export function GatewayProvider({ children }: { children: React.ReactNode }) {
  const user = useUser()

  useEffect(() => {
    const setupGateway = async () => {
      let sessionToken: string | undefined

      try {
        const tokens = await user?.currentSession?.getTokens()
        sessionToken = tokens?.accessToken ?? undefined
      } catch {
        sessionToken = undefined
      }

      initializeGateway({
        baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333',
        projectId: process.env.NEXT_PUBLIC_PROJECT_ID || 'default',
        sessionToken,
      })
    }

    setupGateway()
  }, [user])

  return <>{children}</>
}
