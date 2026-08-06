'use client'

import { useServices } from '@/lib/hooks/useServices'
import { useEffect, useState } from 'react'

interface Connector {
  id: string
  name: string
  status: string
  lastSyncAt: string
}

export default function ConnectorsPage() {
  const services = useServices()
  const [connectors, setConnectors] = useState<Connector[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await services.connectors.list()
        setConnectors(data)
      } catch (error) {
        console.error('[v0] Failed to fetch connectors:', error)
      } finally {
        setLoading(false)
      }
    }

    if (services.meta.isReady) fetch()
  }, [services.meta.isReady])

  if (loading) return <div className="p-8">Loading connectors...</div>

  return (
    <div className="space-y-6 p-8">
      <h1 className="text-3xl font-bold">Connectors</h1>

      <div className="grid gap-4">
        {connectors.map((connector) => (
          <div key={connector.id} className="border rounded-lg p-4 space-y-2">
            <h3 className="font-semibold">{connector.name}</h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
              <div>Status: {connector.status}</div>
              <div>Last Sync: {connector.lastSyncAt}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
