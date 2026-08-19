/**
 * Canonical seed catalogue.
 *
 * Semantic capabilities never name a provider. Tool capabilities do, and are
 * versioned: `email.send` → `gmail.email.send@2`.
 */

import type { JSONSchema, SemanticCapability, ToolCapability } from "./contracts";
import { CapabilityRegistry } from "./registry";

const emailSendInput: JSONSchema = {
  type: "object",
  required: ["to", "subject", "body"],
  additionalProperties: false,
  properties: {
    to: { type: "array", items: { type: "string", format: "email" } },
    cc: { type: "array", items: { type: "string", format: "email" } },
    subject: { type: "string", minLength: 1, maxLength: 998 },
    body: { type: "string", minLength: 1 },
    inReplyTo: { type: "string" },
  },
};

const emailSendOutput: JSONSchema = {
  type: "object",
  properties: {
    messageId: { type: "string" },
    threadId: { type: "string" },
    sentAt: { type: "string", format: "date-time" },
  },
};

const accountUpdateInput: JSONSchema = {
  type: "object",
  required: ["accountId", "fields"],
  additionalProperties: false,
  properties: {
    accountId: { type: "string", minLength: 1 },
    fields: { type: "object", additionalProperties: true },
  },
};

const semanticCapabilities: SemanticCapability[] = [
  {
    id: "email.send",
    domain: "communication",
    name: "Send email",
    description: "Send an email on behalf of the authorized actor.",
    inputSchema: emailSendInput,
    outputSchema: emailSendOutput,
  },
  {
    id: "email.thread.read",
    domain: "communication",
    name: "Read email thread",
    description: "Read a correspondence thread bound to the active work.",
    inputSchema: {
      type: "object",
      required: ["threadId"],
      additionalProperties: false,
      properties: { threadId: { type: "string", minLength: 1 } },
    },
  },
  {
    id: "crm.account.update",
    domain: "crm",
    name: "Update account",
    description: "Update fields on a customer account record.",
    inputSchema: accountUpdateInput,
  },
  {
    id: "crm.account.read",
    domain: "crm",
    name: "Read account",
    description: "Read a customer account record.",
    inputSchema: {
      type: "object",
      required: ["accountId"],
      additionalProperties: false,
      properties: { accountId: { type: "string", minLength: 1 } },
    },
  },
  {
    id: "finance.refund.issue",
    domain: "finance",
    name: "Issue refund",
    description: "Issue a refund against a settled transaction.",
    inputSchema: {
      type: "object",
      required: ["transactionId", "amountMinor", "currency"],
      additionalProperties: false,
      properties: {
        transactionId: { type: "string", minLength: 1 },
        amountMinor: { type: "integer", minimum: 1 },
        currency: { type: "string", minLength: 3, maxLength: 3 },
        reason: { type: "string" },
      },
    },
  },
  {
    /**
     * Arbitrary HTTP is *not* an escape hatch. It exists only as an explicitly
     * registered internal capability so that it carries a tool capability, a
     * connection, a risk class and the same Governance contract as any other
     * action. It is disabled by default and must be enabled per tenant.
     */
    id: "internal.http.request",
    domain: "internal",
    name: "Internal HTTP request",
    description:
      "Registered internal transport capability. Subject to the same Governance contract as any provider capability.",
    inputSchema: {
      type: "object",
      required: ["method", "url"],
      additionalProperties: false,
      properties: {
        method: { type: "string", enum: ["GET", "POST", "PUT", "PATCH", "DELETE"] },
        url: { type: "string", format: "uri" },
        headers: { type: "object", additionalProperties: true },
        body: { type: "string" },
      },
    },
  },
];

export const SEMANTIC_CAPABILITIES: readonly SemanticCapability[] =
  Object.freeze(semanticCapabilities);

const toolCapabilities: ToolCapability[] = [
  {
    id: "gmail.email.send@2",
    capabilityId: "email.send",
    provider: "gmail",
    version: "2",
    connectionType: "google_workspace",
    operation: "users.messages.send",
    inputSchema: emailSendInput,
    outputSchema: emailSendOutput,
    effectSignature: { kind: "email_message", operation: "send", targetType: "gmail_message" },
    riskClass: "medium",
    reversibility: "irreversible",
    scopes: ["https://www.googleapis.com/auth/gmail.send"],
    enabled: true,
  },
  {
    id: "gmail.email.thread.read@1",
    capabilityId: "email.thread.read",
    provider: "gmail",
    version: "1",
    connectionType: "google_workspace",
    operation: "users.threads.get",
    inputSchema: {
      type: "object",
      required: ["threadId"],
      properties: { threadId: { type: "string" } },
    },
    effectSignature: { kind: "email_thread", operation: "read", targetType: "gmail_thread" },
    riskClass: "read",
    reversibility: "reversible",
    scopes: ["https://www.googleapis.com/auth/gmail.readonly"],
    enabled: true,
  },
  {
    id: "salesforce.account.update@3",
    capabilityId: "crm.account.update",
    provider: "salesforce",
    version: "3",
    connectionType: "salesforce",
    operation: "sobjects.Account.patch",
    inputSchema: accountUpdateInput,
    effectSignature: { kind: "crm_account", operation: "update", targetType: "salesforce_account" },
    riskClass: "medium",
    reversibility: "compensatable",
    scopes: ["api", "refresh_token"],
    enabled: true,
  },
  {
    id: "hubspot.account.update@2",
    capabilityId: "crm.account.update",
    provider: "hubspot",
    version: "2",
    connectionType: "hubspot",
    operation: "crm.objects.companies.update",
    inputSchema: accountUpdateInput,
    effectSignature: { kind: "crm_account", operation: "update", targetType: "hubspot_company" },
    riskClass: "medium",
    reversibility: "compensatable",
    scopes: ["crm.objects.companies.write"],
    enabled: true,
  },
  {
    id: "salesforce.account.read@3",
    capabilityId: "crm.account.read",
    provider: "salesforce",
    version: "3",
    connectionType: "salesforce",
    operation: "sobjects.Account.get",
    inputSchema: {
      type: "object",
      required: ["accountId"],
      properties: { accountId: { type: "string" } },
    },
    effectSignature: { kind: "crm_account", operation: "read", targetType: "salesforce_account" },
    riskClass: "read",
    reversibility: "reversible",
    scopes: ["api"],
    enabled: true,
  },
  {
    id: "stripe.refund.issue@1",
    capabilityId: "finance.refund.issue",
    provider: "stripe",
    version: "1",
    connectionType: "stripe",
    operation: "refunds.create",
    inputSchema: {
      type: "object",
      required: ["transactionId", "amountMinor", "currency"],
      properties: {
        transactionId: { type: "string" },
        amountMinor: { type: "integer" },
        currency: { type: "string" },
      },
    },
    effectSignature: { kind: "refund", operation: "create", targetType: "stripe_refund" },
    riskClass: "high",
    reversibility: "irreversible",
    scopes: ["refunds:write"],
    enabled: true,
  },
  {
    id: "internal.http.request@1",
    capabilityId: "internal.http.request",
    provider: "internal",
    version: "1",
    connectionType: "internal_http",
    operation: "http.request",
    inputSchema: {
      type: "object",
      required: ["method", "url"],
      properties: { method: { type: "string" }, url: { type: "string" } },
    },
    effectSignature: {
      kind: "http_exchange",
      operation: "send",
      targetType: "internal_http_response",
    },
    riskClass: "critical",
    reversibility: "irreversible",
    scopes: ["internal:http"],
    // Disabled by default: a tenant must deliberately register it.
    enabled: false,
  },
];

export const TOOL_CAPABILITIES: readonly ToolCapability[] = Object.freeze(toolCapabilities);

export function createCanonicalRegistry(): CapabilityRegistry {
  return new CapabilityRegistry(SEMANTIC_CAPABILITIES, TOOL_CAPABILITIES);
}
