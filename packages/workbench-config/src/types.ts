/**
 * Workbench Config — canonical types.
 *
 * Frozen from the Workbench Matrix (July 17, 2026).
 * These types define the role→capability mapping for the User Workbench.
 */

// ─── Role Identity ────────────────────────────────────────────────────────────

/** The 12 canonical workbench roles. */
export type RoleId =
  | "founder"
  | "customer-success"
  | "sales"
  | "support"
  | "project-management"
  | "marketing"
  | "business-operations"
  | "technology"
  | "human-resources"
  | "finance"
  | "legal"
  | "personal";

// ─── Module ───────────────────────────────────────────────────────────────────

/** L1 Module types available in the Workbench. */
export type ModuleId =
  | "home"
  | "accounts"
  | "contacts"
  | "meetings"
  | "docs"
  | "tasks"
  | "calendar"
  | "risks"
  | "expansion"
  | "analytics"
  | "pipeline"
  | "knowledge-space"
  | "projects"
  | "notes"
  | "team"
  | "ingress"
  | "governance"
  | "continuity"
  | "integrations"
  | "configuration"
  | "activation"
  | "network-graphs"
  | "operations"
  | "admin"
  | "settings"
  | "profile";

// ─── Connected System ─────────────────────────────────────────────────────────

/** External systems that feed data into the Spine. */
export type ConnectedSystem =
  | "salesforce"
  | "hubspot"
  | "zendesk"
  | "freshdesk"
  | "intercom"
  | "slack"
  | "gmail"
  | "google-calendar"
  | "google-analytics"
  | "google-drive"
  | "notion"
  | "confluence"
  | "jira"
  | "linear"
  | "asana"
  | "github"
  | "gitlab"
  | "linkedin"
  | "outreach"
  | "calendly"
  | "zoom"
  | "stripe"
  | "quickbooks"
  | "xero"
  | "netsuite"
  | "docusign"
  | "ironclad"
  | "bamboohr"
  | "workday"
  | "greenhouse"
  | "deel"
  | "gusto"
  | "cloudflare"
  | "vercel"
  | "kubernetes"
  | "meta"
  | "mailchimp"
  | "gainsight"
  | "pipedrive"
  | "close"
  | "chargebee"
  | "tally"
  | "todoist"
  | "ticktick"
  | "obsidian"
  | "readwise"
  | "gong"
  | "mixpanel"
  | "amplitude";

// ─── AI Capability ────────────────────────────────────────────────────────────

/** Twin cognitive capabilities per role. */
export type AiCapability =
  | "executive-twin"
  | "cross-domain-intelligence"
  | "predictive-insights"
  | "risk-prediction"
  | "next-best-action"
  | "meeting-intelligence"
  | "deal-intelligence"
  | "forecasting"
  | "opportunity-scoring"
  | "case-summaries"
  | "auto-classification"
  | "suggested-resolution"
  | "delivery-intelligence"
  | "sprint-analysis"
  | "campaign-intelligence"
  | "attribution"
  | "content-assistant"
  | "operational-twin"
  | "process-mining"
  | "code-intelligence"
  | "architecture-advisor"
  | "talent-intelligence"
  | "hiring-assistant"
  | "financial-intelligence"
  | "variance-analysis"
  | "contract-intelligence"
  | "clause-review"
  | "personal-twin"
  | "daily-briefing";

// ─── Operational Feature ──────────────────────────────────────────────────────

/** Workflows and operational tools per role. */
export type OperationalFeature =
  | "governance"
  | "continuity"
  | "approvals"
  | "kpis"
  | "command-center"
  | "qbrs"
  | "health-scores"
  | "expansion"
  | "renewals"
  | "pipeline-reviews"
  | "forecasting"
  | "sla-tracking"
  | "escalations"
  | "incident-response"
  | "resource-planning"
  | "dependencies"
  | "risks"
  | "campaign-planning"
  | "roi-analysis"
  | "cross-functional-coordination"
  | "deployments"
  | "change-management"
  | "reviews"
  | "onboarding"
  | "compliance"
  | "budgeting"
  | "close-process"
  | "personal-productivity";

// ─── MCP Capability ───────────────────────────────────────────────────────────

/** Capabilities resolved through the MCP Pool. */
export type McpCapability =
  | "entity360.*"
  | "entity360.account"
  | "entity360.contact"
  | "entity360.deal"
  | "entity360.ticket"
  | "entity360.project"
  | "entity360.campaign"
  | "entity360.contract"
  | "entity360.employee"
  | "entity360.invoice"
  | "entity360.subscription"
  | "entity360.task"
  | "connections.*"
  | "connections.list"
  | "connections.get"
  | "connections.connect"
  | "connections.status"
  | "sync.*"
  | "tasks.*"
  | "tasks.create"
  | "tasks.assign"
  | "tasks.status-change"
  | "analytics.*"
  | "analytics.health-score"
  | "analytics.nrr"
  | "analytics.pipeline-velocity"
  | "analytics.win-rate"
  | "analytics.campaign-performance"
  | "analytics.revenue"
  | "analytics.mrr"
  | "knowledge.*"
  | "knowledge.search"
  | "knowledge.create"
  | "pipeline.*"
  | "signals.*"
  | "projects.*"
  | "calendar.*"
  | "docs.*"
  | "meetings.*"
  | "admin.*"
  | "billing.*"
  | "connectors.*"
  | "webhooks.*"
  | "schemas.*";

// ─── Role Configuration ───────────────────────────────────────────────────────

/** Complete configuration for a Workbench role. */
export interface RoleConfig {
  /** Unique role identifier. */
  id: RoleId;
  /** Human-readable label. */
  label: string;
  /** Short label for sidebar. */
  shortLabel: string;
  /** Role description. */
  description: string;
  /** Departmental modules for this role. */
  modules: ModuleId[];
  /** External systems connected for this role. */
  connectedSystems: ConnectedSystem[];
  /** AI capabilities available to this role. */
  aiCapabilities: AiCapability[];
  /** Operational features for this role. */
  operationalFeatures: OperationalFeature[];
  /** MCP capabilities this role can invoke. */
  mcpCapabilities: McpCapability[];
  /** Spine projection key. */
  spineProjection: string;
  /** Default role for RBAC. */
  defaultRole: string;
}
