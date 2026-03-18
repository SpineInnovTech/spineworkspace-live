// Core Exports
export * from "./intelligent-manager";
export * from "./orchestrator";

// Accounting Connectors
export * from "./accounting/zoho-books";
export * from "./accounting/quickbooks";
export * from "./accounting/stripe";

// CRM Connectors
export * from "./crm/salesforce";
export * from "./crm/hubspot";

// Support Connectors
export * from "./support/zendesk";
export * from "./support/freshworks";

// E-commerce Connectors
export * from "./ecommerce/shopify";

// Communication Connectors
export * from "./communication/slack";
export * from "./communication/intercom";
export * from "./communication/gmail";
export * from "./communication/outlook";
export * from "./communication/discord";

// Marketing Connectors
export * from "./marketing/mailchimp";
export * from "./marketing/segment";

// Analytics Connectors
export * from "./analytics/google-analytics";
export * from "./analytics/mixpanel";
export * from "./analytics/tableau";

// Compliance Connectors
export * from "./compliance/indiafilings";
export * from "./compliance/gst-portal";

// Project Management / Engineering Connectors
export * from "./project-management/jira";
export * from "./project-management/linear";
export * from "./project-management/github";
export * from "./project-management/asana";

// Productivity Connectors
export * from "./productivity/notion";
export * from "./productivity/google-drive";
export * from "./productivity/google-calendar";
export * from "./productivity/calendly";

// AI Connectors
export * from "./ai/openai";
export * from "./ai/anthropic";

// Domain Master Connector Pattern
export * from "./domain-master";

// Accelerators
export * from "./accelerators";

// Connector adapters (canonical catalog — full contract: testConnection, getMetadata, sync)
export * from "./placeholders";

// Sync adapters (universal sync for all 18 real-API connectors)
export * from "./sync-adapters";

// Catalog, registry, and types
export * from "./catalog-types";
export * from "./catalog";
export * from "./registry";
