import axios, { AxiosInstance } from "axios";
import {
  BaseConnector,
  ConnectorConfig,
  ConnectorMetadata,
} from "@integratewise/connector-contracts";

export interface GoogleAnalyticsConfig extends ConnectorConfig {
  /** OAuth2 access token (required for testConnection and API calls). */
  accessToken?: string;
}

/**
 * Google Analytics connector. Uses Analytics Management API v3 for connection test,
 * and can be extended for GA4 Data API (runReport) with propertyId.
 */
export class GoogleAnalyticsConnector extends BaseConnector {
  private client: AxiosInstance;
  protected override config: GoogleAnalyticsConfig;

  constructor(config: GoogleAnalyticsConfig) {
    super(config);
    this.config = config;
    const headers: Record<string, string> = { Accept: "application/json" };
    if (config.accessToken) {
      headers["Authorization"] = `Bearer ${config.accessToken}`;
    }
    this.client = axios.create({
      baseURL: "https://www.googleapis.com/analytics/v3/management",
      headers,
    });
  }

  getMetadata(): ConnectorMetadata {
    return {
      id: "google-analytics",
      name: "Google Analytics",
      version: "1.0.0",
      apiVersion: "v3",
      capabilities: { sync: true, webhooks: false, dataVelocity: "low" },
    };
  }

  async testConnection(): Promise<boolean> {
    if (!this.config.accessToken) {
      return false;
    }
    try {
      const response = await this.client.get("/accountSummaries");
      return (
        response.status === 200 &&
        (Array.isArray(response.data?.items) || response.data?.items === undefined)
      );
    } catch {
      return false;
    }
  }

  async getReport(
    _params: Record<string, unknown>
  ): Promise<{ rows: unknown[]; totals: Record<string, unknown> }> {
    return {
      rows: [],
      totals: {},
    };
  }
}
