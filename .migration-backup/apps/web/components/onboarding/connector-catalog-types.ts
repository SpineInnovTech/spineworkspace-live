/** Read-only catalog response shared by onboarding discovery surfaces. */
export interface CatalogConnector {
  id: string;
  name: string;
  category: string;
  flowType: string;
  connectionMethod: "nango" | "api_wrapper" | "ai_provider" | string;
  status: "connected" | "available" | string;
  supportedEntities?: string[];
  authType?: string;
  departments?: string[];
}

export interface CatalogResponse {
  connectors?: CatalogConnector[];
  domain?: string | null;
  total?: number;
  catalogSize?: number;
  error?: string;
}
