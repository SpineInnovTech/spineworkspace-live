'use client'

import { useCallback, useEffect, useState } from 'react'
import { getGateway, type Integration, type IntegrationStatus } from '@/lib/gateway-sdk'

export function useIntegrations() {
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const gateway = getGateway()
      const result = await gateway.integrations.list()
      setIntegrations(result.integrations)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load integrations')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { integrations, isLoading, error, refresh }
}

export function useIntegrationStatus(provider: string) {
  const [status, setStatus] = useState<IntegrationStatus | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const gateway = getGateway()
      const result = await gateway.integrations.getStatus(provider)
      setStatus(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get status')
    } finally {
      setIsLoading(false)
    }
  }, [provider])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { status, isLoading, error, refresh }
}

export function useIntegrationConnect() {
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const connect = useCallback(async (provider: string, extraParams?: Record<string, string>) => {
    setIsConnecting(true)
    setError(null)
    try {
      const gateway = getGateway()
      const result = await gateway.integrations.authorize(provider, extraParams)
      window.location.href = result.authorization_url
      return result
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start authorization')
      setIsConnecting(false)
      return null
    }
  }, [])

  return { connect, isConnecting, error }
}

export function useIntegrationDisconnect() {
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const disconnect = useCallback(async (provider: string) => {
    setIsDisconnecting(true)
    setError(null)
    try {
      const gateway = getGateway()
      await gateway.integrations.disconnect(provider)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disconnect')
      return false
    } finally {
      setIsDisconnecting(false)
    }
  }, [])

  return { disconnect, isDisconnecting, error }
}
