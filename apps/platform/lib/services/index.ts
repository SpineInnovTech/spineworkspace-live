"use client";

/**
 * Platform Service Client Library
 *
 * Central hub for all backend service integrations.
 * Every service routes through the Gateway (/api/v1/*) which handles:
 * - Authentication & tenant binding
 * - Authorization checks
 * - Zero-trust enforcement
 * - Request routing to the appropriate service
 *
 * This follows the Golden Loop:
 * Action → UI → API → Service → Storage → Event → Cache → Render
 */

export * from "./gateway";
export * from "./tenants";
export * from "./admin";
export * from "./connectors";
export * from "./mcp";
export * from "./capabilities";
export * from "./knowledge";
export * from "./memory";
export {
  GovernanceClient,
  governanceClient,
  type Policy as GovernancePolicy,
  type PolicyRule as GovernancePolicyRule,
  type Proposal as GovernanceProposal,
  type Approval as GovernanceApproval,
  type ExecutionControl,
  type Guardrail,
  type ComplianceReport,
} from "./governance";
export * from "./observability";
export * from "./spine";
export * from "./agents";

// Type definitions
export type { ServiceError, ServiceResponse, PaginatedResponse } from "./types";
