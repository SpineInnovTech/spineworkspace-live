/**
 * Workbench Capabilities — Core 80/20 Operational Surface
 *
 * Every view in the User Workbench exposes these native capabilities.
 * The Workbench doesn't replace native apps — it surfaces the 20% of actions
 * users perform 80% of the time, with deep links to native apps for advanced workflows.
 */

import type { ConnectedSystem } from "@/types/workbench-config";

/** Core capability categories — the 80/20 operational surface */
export type CoreCapabilityId =
  // Communication
  | "call"
  | "email"
  | "message"
  | "schedule"

  // CRM / Business Operations
  | "crm.open"
  | "crm.update"
  | "crm.create"

  // Ticketing / Issues
  | "ticket.create"
  | "ticket.open"

  // Knowledge / Docs
  | "notion.open"
  | "notion.create"
  | "docs.open"

  // Development
  | "github.open"
  | "github.create"
  | "github.comment"

  // Meetings / Calls
  | "meeting.join"
  | "meeting.record"
  | "meeting.notes"

  // Analytics / Reporting
  | "analytics.open"
  | "report.generate";

/** Capability invocation context — what entity/user/action triggered this */
export interface CapabilityContext {
  /** The entity this capability operates on */
  entity?: {
    type: "account" | "contact" | "deal" | "ticket" | "meeting" | "task" | "project" | "campaign";
    id: string;
    name: string;
    spineId?: string;
    externalIds?: Partial<Record<ConnectedSystem, string>>;
    metadata?: Record<string, unknown>;
  };
  /** Current user context */
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  /** Current view/module context */
  view?: {
    moduleId: string;
    modulePath: string;
  };
  /** Additional invocation parameters */
  params?: Record<string, unknown>;
}

/** Capability execution result */
export interface CapabilityResult {
  success: boolean;
  deepLink?: string;
  data?: unknown;
  error?: string;
  requiresApproval?: boolean;
  approvalId?: string;
}

/** Capability definition */
export interface WorkbenchCapability {
  id: CoreCapabilityId;
  label: string;
  description: string;
  category:
    | "communication"
    | "crm"
    | "ticketing"
    | "knowledge"
    | "development"
    | "meetings"
    | "analytics";
  requiredSystems: ConnectedSystem[];
  available: (context: CapabilityContext) => boolean;
  execute: (
    context: CapabilityContext,
    params?: Record<string, unknown>
  ) => Promise<CapabilityResult>;
  shortcut?: string;
  order: number;
}

/** Capability provider interface */
export interface CapabilityProvider {
  capabilities: CoreCapabilityId[];
  isReady: (context: CapabilityContext) => boolean;
  execute: (
    capabilityId: CoreCapabilityId,
    context: CapabilityContext,
    params?: Record<string, unknown>
  ) => Promise<CapabilityResult>;
  getDeepLink?: (capabilityId: CoreCapabilityId, context: CapabilityContext) => string | null;
}

/** Registry of all capability providers */
export interface CapabilityRegistry {
  register(provider: CapabilityProvider): void;
  unregister(capabilityId: CoreCapabilityId): void;
  getProvider(capabilityId: CoreCapabilityId): CapabilityProvider | undefined;
  getAvailableCapabilities(context: CapabilityContext): WorkbenchCapability[];
  execute(
    capabilityId: CoreCapabilityId,
    context: CapabilityContext,
    params?: Record<string, unknown>
  ): Promise<CapabilityResult>;
}
