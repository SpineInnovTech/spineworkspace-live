export type MarketplaceConnectorKind = "operational" | "cognitive";
export type MarketplaceConnectorStatus = "available" | "preview";
export type MarketplaceConnectorSource = "code" | "spine" | "code+spine";

export interface CodeConnectorCatalogEntry {
  id: string;
  name: string;
  domain: string;
  category: string;
  authType: string;
  departments?: string[];
  industries?: string[];
  mcpTools?: string[];
  webhookSupport?: boolean;
  supportedEntities?: string[];
}

export interface SpineConnectorCatalogEntry {
  id: string;
  name: string;
  category: MarketplaceConnectorKind;
  auth_type: "oauth" | "api_key";
  description: string;
  icon: string;
  mcp_tools: string[];
}

export interface MarketplaceConnector {
  id: string;
  slug: string;
  name: string;
  description: string;
  kind: MarketplaceConnectorKind;
  category: string;
  domain: string;
  authType: string;
  status: MarketplaceConnectorStatus;
  source: MarketplaceConnectorSource;
  icon?: string;
  departments: string[];
  industries: string[];
  mcpTools: string[];
  supportedEntities: string[];
  webhookSupport?: boolean;
}

export interface MarketplaceConnectorFilters {
  query?: string;
  kind?: MarketplaceConnectorKind | "all";
  category?: string | "all";
  status?: MarketplaceConnectorStatus | "all";
}
