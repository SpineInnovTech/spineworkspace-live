import type { ConnectorCategory, PrimaryRole } from "@/lib/data/types";

export const roleLabels: Record<PrimaryRole, string> = {
  customer_success: "Customer Success",
  sales_revenue: "Sales & Revenue",
  operations: "Operations",
  business_intelligence: "Business Intelligence",
  engineering: "Engineering",
};

export const categoryLabels: Record<ConnectorCategory, string> = {
  crm: "CRM",
  support: "Support",
  productivity: "Productivity",
  communication: "Communication",
  data_warehouse: "Data Warehouse",
  devops: "DevOps",
  finance: "Finance",
  storage: "Storage",
};

/**
 * Which connector categories a role's Workbench composes fields and data
 * from. The Workbench is not one tool's view — it pulls the categories a
 * role actually works across into a single surface.
 */
export const roleCategoryFocus: Record<PrimaryRole, ConnectorCategory[]> = {
  customer_success: ["support", "crm", "communication", "productivity"],
  sales_revenue: ["crm", "finance", "communication"],
  operations: ["data_warehouse", "devops", "storage", "productivity"],
  business_intelligence: ["data_warehouse", "finance", "crm"],
  engineering: ["devops", "storage", "communication"],
};
