import { createContext, useContext } from "react"
import type {
  L1Projection,
  TwinMemory,
  TwinWorkbench,
  WorkbenchContext,
  Twin,
  KnowledgeDocument,
} from "@integratewise/types"

/**
 * L1 Projection Context
 * Provides workbench UI rendering context: metrics, widgets, actions tailored to role/domain
 * Includes domain routing for workspace navigation
 */
export interface L1ContextValue {
  projection: L1Projection | null
  workbench_context: WorkbenchContext | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  // Domain routing (from role)
  domain?: string
  defaultView?: string
  suggestedConnectors?: string[]
}

export const L1Context = createContext<L1ContextValue | undefined>(undefined)

export function useL1Projection() {
  const context = useContext(L1Context)
  if (!context) {
    throw new Error("useL1Projection must be used within L1Provider")
  }
  return context
}

/**
 * L2 Twin Memory Context
 * Provides access to learned patterns, twins, knowledge, and institutional memory
 */
export interface L2ContextValue {
  twin_memory: TwinMemory | null
  selected_twin: Twin | null
  knowledge_docs: KnowledgeDocument[]
  loading: boolean
  error: string | null
  set_selected_twin: (twin: Twin | null) => void
  add_twin: (twin: Twin) => Promise<void>
  update_twin: (twin: Twin) => Promise<void>
  add_knowledge: (doc: KnowledgeDocument) => Promise<void>
  query_twins: (filter: Record<string, any>) => Twin[]
  query_knowledge: (filter: Record<string, any>) => KnowledgeDocument[]
}

export const L2Context = createContext<L2ContextValue | undefined>(undefined)

export function useL2Memory() {
  const context = useContext(L2Context)
  if (!context) {
    throw new Error("useL2Memory must be used within L2Provider")
  }
  return context
}

/**
 * Twin Workbench Context
 * Combined L1 + L2 for viewing and managing twins
 */
export interface TwinWorkbenchContextValue {
  workbench: TwinWorkbench | null
  twins: Twin[]
  insights: any[]
  loading: boolean
  error: string | null
  select_twin: (id: string) => void
  correlate_twins: (twin_a_id: string, twin_b_id: string) => Promise<void>
  approve_twin: (id: string) => Promise<void>
  create_memory_rule: (twin_id: string) => Promise<void>
}

export const TwinWorkbenchContext = createContext<TwinWorkbenchContextValue | undefined>(undefined)

export function useTwinWorkbench() {
  const context = useContext(TwinWorkbenchContext)
  if (!context) {
    throw new Error("useTwinWorkbench must be used within TwinWorkbenchProvider")
  }
  return context
}

/**
 * Connector + Auth Context
 * Provides authenticated access to connectors and user context
 */
export interface ConnectorAuth {
  connector_name: string
  access_token?: string
  refresh_token?: string
  expires_at?: Date
  scopes: string[]
  status: "connected" | "disconnected" | "error"
  error?: string
}

export interface AuthContextValue {
  user_id: string | null
  org_id: string | null
  user_role: string | null
  authenticated: boolean
  loading: boolean
  connectors: Record<string, ConnectorAuth>
  connect_connector: (connector: string, auth: ConnectorAuth) => Promise<void>
  disconnect_connector: (connector: string) => Promise<void>
  get_connector_auth: (connector: string) => ConnectorAuth | null
  refresh_connector_auth: (connector: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}

/**
 * Unified Context Hook
 * Access all layers from one place
 */
export interface UnifiedContextValue {
  l1: L1ContextValue
  l2: L2ContextValue
  auth: AuthContextValue
}

export function useUnifiedContext(): UnifiedContextValue {
  const l1 = useL1Projection()
  const l2 = useL2Memory()
  const auth = useAuth()
  return { l1, l2, auth }
}
