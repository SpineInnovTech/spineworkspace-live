import { GatewayClient } from "./client"
import { AuthModule } from "./auth"
import { BillingModule } from "./billing"
import { CSModule } from "./cs"
import { GoalsModule } from "./goals"
import { InsightsModule } from "./insights"
import { MetricsModule } from "./metrics"
import { WorkspaceModule } from "./workspace"
import { TriageModule } from "./triage"
import { GovernanceModule } from "./governance"
import { ConnectorsModule } from "./connectors"
import { AIModule } from "./ai"

export interface IWSDKOptions {
  gatewayUrl: string
  tenantId?: string
  getToken: () => Promise<string | null>
}

export interface IWSDK {
  auth: AuthModule
  billing: BillingModule
  cs: CSModule
  goals: GoalsModule
  insights: InsightsModule
  metrics: MetricsModule
  workspace: WorkspaceModule
  triage: TriageModule
  governance: GovernanceModule
  connectors: ConnectorsModule
  ai: AIModule
}

export function createSDK(opts: IWSDKOptions): IWSDK {
  const client = new GatewayClient(opts.gatewayUrl, opts.getToken, opts.tenantId)

  return {
    auth: new AuthModule(client),
    billing: new BillingModule(client),
    cs: new CSModule(client),
    goals: new GoalsModule(client),
    insights: new InsightsModule(client),
    metrics: new MetricsModule(client),
    workspace: new WorkspaceModule(client),
    triage: new TriageModule(client),
    governance: new GovernanceModule(client),
    connectors: new ConnectorsModule(client),
    ai: new AIModule(client),
  }
}
