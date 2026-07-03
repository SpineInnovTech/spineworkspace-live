export type ConnectorStatus = "active" | "pending" | "failed" | "disconnected"

export interface Connector {
  id: string
  name: string
  type: string
  status: ConnectorStatus
  config?: Record<string, unknown>
}
