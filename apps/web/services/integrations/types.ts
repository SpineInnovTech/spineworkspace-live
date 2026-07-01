export interface Integration {
  id: string
  provider: string
  status: "connected" | "disconnected" | "error"
  lastSync?: string
}
