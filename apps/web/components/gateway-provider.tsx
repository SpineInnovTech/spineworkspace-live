'use client'

import { useEffect } from 'react'
import { useSession } from '@descope/nextjs-sdk/client'
import { initializeGateway } from '@/lib'

export function GatewayProvider({ children }: { children: React.ReactNode }) {
  const { isSessionLoading, sessionToken } = useSession()

  useEffect(() => {
    if (isSessionLoading) return

    initializeGateway({
      baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333',
      projectId: process.env.NEXT_PUBLIC_PROJECT_ID || 'default',
      sessionToken: sessionToken || undefined,
    })
  }, [isSessionLoading, sessionToken])

  return <>{children}</>
}
