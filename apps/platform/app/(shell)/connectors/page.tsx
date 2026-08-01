import { connectors, connectorTotal } from '@/lib/data'
import { ConnectorCatalog } from '@/components/connectors/connector-catalog'

export const metadata = {
  title: 'Connectors — IntegrateWise Platform',
}

export default function ConnectorsPage() {
  const connected = connectors.filter((c) => c.status === 'connected').length

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Connectors</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {connected} connected of {connectorTotal} in the catalog. Cascade
          discovery: host platform → connected tools → workspace.
        </p>
      </div>
      <ConnectorCatalog />
    </div>
  )
}
