// @integratewise/sdk — typed gateway client, zero direct DB calls
// ALL writes enforce: sdk → gateway → govern → Triage Bot → store

export { GatewayClient } from "./client"

// Domain modules
export * from "./auth"
export * from "./billing"
export * from "./cs"
export * from "./goals"
export * from "./insights"
export * from "./metrics"
export * from "./workspace"
export * from "./triage"
export * from "./governance"
export * from "./connectors"
export * from "./ai"

// Re-export factory helper
export { createSDK } from "./factory"
