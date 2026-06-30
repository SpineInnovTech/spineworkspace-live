/**
 * lib/shared/types.ts
 *
 * Canonical types shared across all independent application projections.
 * Every app (Personal OS, Business Intelligence, CS Operations, Workspace,
 * Ops, Docs, Chat, IntegrateWise OS) consumes these — never duplicates them.
 *
 * Architecture principle: many frontends, one backend.
 * These types model the contract at the shared infrastructure boundary.
 */

// ─── Identity ─────────────────────────────────────────────────────────────────

export interface IWUser {
  id: string
  email: string
  name: string
  avatar?: string
  orgId: string
  role: UserRole
  department: Department
  industry: Industry
  plan: "free" | "starter" | "pro" | "enterprise"
  onboarded: boolean
  createdAt: string
}

export type UserRole =
  | "owner"
  | "admin"
  | "manager"
  | "member"
  | "viewer"
  | "cs_lead"
  | "cs_rep"
  | "sales_lead"
  | "sales_rep"
  | "analyst"
  | "ops"
  | "finance"
  | "marketing"
  | "product"
  | "engineering"
  | "hr"
  | "legal"
  | "procurement"
  | "it_admin"
  | "executive"

// ─── 12 Departments ───────────────────────────────────────────────────────────

export type Department =
  | "SALES"
  | "MARKETING"
  | "CUSTOMER_SUCCESS"
  | "PRODUCT"
  | "ENGINEERING"
  | "OPERATIONS"
  | "FINANCE"
  | "HR"
  | "LEGAL"
  | "DATA"
  | "PARTNERSHIPS"
  | "EXECUTIVE"

export const DEPARTMENTS: Record<Department, { label: string; color: string; icon: string }> = {
  SALES: { label: "Sales", color: "oklch(0.55 0.18 25)", icon: "TrendingUp" },
  MARKETING: { label: "Marketing", color: "oklch(0.58 0.18 340)", icon: "Megaphone" },
  CUSTOMER_SUCCESS: { label: "Customer Success", color: "oklch(0.55 0.18 295)", icon: "HeartHandshake" },
  PRODUCT: { label: "Product", color: "oklch(0.52 0.18 270)", icon: "Layers" },
  ENGINEERING: { label: "Engineering", color: "oklch(0.50 0.15 220)", icon: "Code2" },
  OPERATIONS: { label: "Operations", color: "oklch(0.55 0.15 155)", icon: "Settings2" },
  FINANCE: { label: "Finance", color: "oklch(0.53 0.15 130)", icon: "DollarSign" },
  HR: { label: "HR", color: "oklch(0.58 0.18 15)", icon: "Users" },
  LEGAL: { label: "Legal", color: "oklch(0.45 0.10 245)", icon: "Scale" },
  DATA: { label: "Data", color: "oklch(0.52 0.16 200)", icon: "BarChart3" },
  PARTNERSHIPS: { label: "Partnerships", color: "oklch(0.56 0.18 55)", icon: "Handshake" },
  EXECUTIVE: { label: "Executive", color: "oklch(0.30 0.08 264)", icon: "Crown" },
}

// ─── 11 Industries ────────────────────────────────────────────────────────────

export type Industry =
  | "SAAS"
  | "FINTECH"
  | "HEALTHCARE"
  | "ECOMMERCE"
  | "MEDIA"
  | "LOGISTICS"
  | "REAL_ESTATE"
  | "EDUCATION"
  | "CONSULTING"
  | "MANUFACTURING"
  | "NON_PROFIT"

export const INDUSTRIES: Record<Industry, { label: string; description: string }> = {
  SAAS: { label: "SaaS", description: "Software as a Service" },
  FINTECH: { label: "Fintech", description: "Financial Technology" },
  HEALTHCARE: { label: "Healthcare", description: "Health & Life Sciences" },
  ECOMMERCE: { label: "E-Commerce", description: "Online Retail & Commerce" },
  MEDIA: { label: "Media", description: "Media & Entertainment" },
  LOGISTICS: { label: "Logistics", description: "Supply Chain & Logistics" },
  REAL_ESTATE: { label: "Real Estate", description: "Property & Real Estate" },
  EDUCATION: { label: "Education", description: "EdTech & Learning" },
  CONSULTING: { label: "Consulting", description: "Professional Services" },
  MANUFACTURING: { label: "Manufacturing", description: "Industrial & Manufacturing" },
  NON_PROFIT: { label: "Non-Profit", description: "NGO & Non-Profit" },
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthState {
  user: IWUser | null
  session: AuthSession | null
  loading: boolean
  error: string | null
}

export interface AuthSession {
  accessToken: string
  refreshToken: string
  expiresAt: number
  provider: "supabase" | "clerk" | "mock"
}

// ─── Loader ───────────────────────────────────────────────────────────────────

export type LoaderStage =
  | "idle"
  | "authenticating"
  | "resolving_context"
  | "fetching_spine"
  | "normalizing"
  | "ready"
  | "error"

export interface LoaderState {
  stage: LoaderStage
  progress: number // 0–100
  message: string
  error?: string
}

// ─── Normalizer ───────────────────────────────────────────────────────────────

export interface NormalizedRecord<T = unknown> {
  id: string
  source: string // connector slug: "hubspot", "salesforce", "linear", etc.
  type: string   // canonical type: "account", "contact", "deal", "issue"
  data: T
  normalizedAt: string
  version: number
}

export interface NormalizerContract {
  normalize<T>(raw: unknown, source: string, type: string): NormalizedRecord<T>
  denormalize<T>(record: NormalizedRecord<T>): T
}

// ─── Spine ────────────────────────────────────────────────────────────────────

export interface SpinePayload {
  user: IWUser
  department: Department
  industry: Industry
  connectors: ConnectorStatus[]
  features: FeatureFlag[]
  metadata: Record<string, unknown>
  fetchedAt: string
}

export interface ConnectorStatus {
  id: string
  slug: string
  label: string
  category: "CRM" | "TASK" | "WORKSPACE" | "FINANCE" | "ANALYTICS" | "OTHER"
  connected: boolean
  lastSyncedAt?: string
  errorCount: number
}

export interface FeatureFlag {
  key: string
  enabled: boolean
  variant?: string
}

// ─── Services (Gateway contracts) ────────────────────────────────────────────

export interface GatewayRequest<T = unknown> {
  endpoint: string
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: T
  headers?: Record<string, string>
}

export interface GatewayResponse<T = unknown> {
  data: T
  status: number
  ok: boolean
  requestId: string
}

// ─── Integrations ─────────────────────────────────────────────────────────────

export interface IntegrationDefinition {
  id: string
  slug: string
  label: string
  description: string
  category: ConnectorStatus["category"]
  logoUrl?: string
  authType: "oauth2" | "api_key" | "webhook" | "none"
  capabilities: IntegrationCapability[]
}

export type IntegrationCapability =
  | "read"
  | "write"
  | "sync"
  | "webhook"
  | "realtime"
  | "bi_directional"

// ─── Application Projection ───────────────────────────────────────────────────

/**
 * Each independent application declares its projection identity.
 * This is NOT a shell config — it is the application's self-description
 * as a projection of the shared backend.
 */
export interface AppProjection {
  /** Stable application ID used in routing and telemetry */
  id: string
  /** Human-readable name */
  label: string
  /** Short description of what this app surfaces */
  description: string
  /** Primary department this app is optimized for */
  primaryDepartment: Department
  /** Which industries this projection supports (empty = all) */
  supportedIndustries: Industry[]
  /** CSS variable override for brand accent (OKLCH string) */
  accentColor: string
  /** Route prefix this app lives under */
  routePrefix: string
  /** Whether this projection needs the Twin Workbench */
  hasTwinWorkbench: boolean
}
