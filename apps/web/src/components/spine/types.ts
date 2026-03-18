/**
 * IntegrateWise Architecture Contracts
 *
 * Every entity, view, and metric traces to org growth or client outcomes.
 * Org Types: PRODUCT (product-led growth) | SERVICES (service delivery excellence) | HYBRID
 *
 * Two-axis model: 12 Departments (functional) × 11 Industries (vertical schema extensions)
 */

export type OrgType = "PRODUCT" | "SERVICES" | "HYBRID";

/** 12 Departments — functional areas that define workspace modules and metrics */
export type DepartmentId =
  | "SALES"
  | "MARKETING"
  | "REVOPS"
  | "CUSTOMER_SUCCESS"
  | "SUPPORT"
  | "ENGINEERING"
  | "PRODUCT"
  | "FINANCE"
  | "LEGAL"
  | "HR"
  | "SUPPLY_CHAIN"
  | "SERVICE_OPS";

/** 11 Industries — vertical schema extensions (entities + compliance) */
export type IndustryId =
  | "SAAS_TECH"
  | "PROFESSIONAL_SERVICES"
  | "HEALTHCARE"
  | "EDUCATION"
  | "MANUFACTURING"
  | "AUTOMOTIVE"
  | "RETAIL_COMMERCE"
  | "FINANCIAL_SERVICES"
  | "LOGISTICS"
  | "MEDIA"
  | "PUBLIC_SECTOR";

/** User type — determines workspace model (personal=2, business=multi, executive=multi+visibility) */
export type UserType = "personal" | "work" | "business";

/** Company size tiers — drives connector suggestions and depth matrix */
export type CompanySize = "solo" | "startup" | "small" | "medium" | "large" | "enterprise";

export type CTXEnum =
  | "CTX_CS"
  | "CTX_SALES"
  | "CTX_SUPPORT"
  | "CTX_PM"
  | "CTX_MARKETING"
  | "CTX_BIZOPS"
  | "CTX_TECH"
  | "CTX_HR"
  | "CTX_FINANCE"
  | "CTX_LEGAL"
  | "CTX_REVOPS"
  | "CTX_PRODUCT"
  | "CTX_SUPPLY_CHAIN"
  | "CTX_SERVICE_OPS"
  | "CTX_EXECUTIVE";

export type L1Module =
  | "Home"
  | "Projects"
  | "Accounts"
  | "Contacts"
  | "Meetings"
  | "Docs"
  | "Tasks"
  | "Calendar"
  | "Notes"
  | "Knowledge Space"
  | "Team"
  | "Pipeline"
  | "Risks"
  | "Expansion"
  | "Analytics"
  | "Integrations"
  | "AI Chat"
  | "Settings"
  | "Subscriptions"
  | "Profile"
  | "Campaigns"
  | "Workflows"
  | "Deals"
  | "Forecasting"
  | "Activities"
  | "Quotes"
  | "Attribution"
  | "Forms"
  | "Social"
  | "Email Studio"
  | "Blog"
  | "SEO"
  | "Media Library"
  | "Pages"
  | "Theme"
  | "Website"
  | "RBAC"
  | "Approvals"
  | "Admin"
  | "AR/AP"
  | "Triage";

export type L2Component =
  | "SpineUI"
  | "ContextUI"
  | "KnowledgeUI"
  | "Evidence Drawer"
  | "Signals"
  | "Think"
  | "Act"
  | "HITL"
  | "Govern"
  | "Adjust"
  | "Repeat"
  | "Audit Trail"
  | "Agent Config"
  | "Digital Twin";

export interface GoalRef {
  id: string;
  type: "CLIENT" | "BUSINESS" | "USER";
  label: string;
  weight: number;
  orgType?: OrgType;
  impact?: "HIGH" | "MEDIUM" | "LOW";
  alignmentScore?: number;
}

export interface ApprovalToken {
  token: string;
  issuedAt: string;
  expiresAt: string;
  scope: string[];
  governId: string;
}

export interface HITLProposal {
  id: string;
  action: string;
  reasoning: string;
  confidence: number;
  goalImpact: number;
  status: "PENDING" | "APPROVED" | "DENIED" | "REVISED";
  token?: ApprovalToken;
}

export interface SpineEntity {
  id: string;
  type: string;
  goal_refs: string[];
  provenance: any;
  data: Record<string, any>;
}

export interface ViewContext {
  activeCtx: CTXEnum;
  viewMode: "PERSONAL" | "ACCOUNT" | "BUSINESS";
  activeGoalId?: string;
  inheritancePath: string[];
  orgType?: OrgType;
  activeLens?: "PROVIDER" | "CLIENT";
}

export type ViewMode = "personal" | "work" | "project";

export interface IntelligenceAlert {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  message: string;
  source: string;
  timestamp: string;
  actionLabel?: string;
  dismissed?: boolean;
}
