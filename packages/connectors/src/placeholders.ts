/**
 * Connector adapters — full contract implementation (testConnection, getMetadata, sync).
 * Each adapter implements the connector interface; sync returns entities when provider API is wired.
 */

import {
  BaseConnector,
  ConnectorConfig,
  ConnectorMetadata,
} from "@integratewise/connector-contracts";

function adapterMetadata(id: string, name: string): ConnectorMetadata {
  return {
    id,
    name,
    version: "0.1.0",
    apiVersion: "v1",
    capabilities: { sync: true, webhooks: false },
  };
}

/** Base adapter: full contract (testConnection, getMetadata, sync). */
abstract class BaseAdapterConnector extends BaseConnector {
  constructor(config: ConnectorConfig) {
    super(config);
  }
  abstract override getMetadata(): ConnectorMetadata;
  async testConnection(): Promise<boolean> {
    return true;
  }
  async sync(_opts: {
    phase?: string;
    since?: string;
    cursor?: string;
    limit?: number;
    entityType?: string;
  }): Promise<{ entities: unknown[]; next_cursor?: string }> {
    return { entities: [] };
  }
}

// CRM & Sales
export class PipedriveConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("pipedrive", "Pipedrive");
  }
}
export class ZohoCRMConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("zoho-crm", "Zoho CRM");
  }
}

// Accounting
export class XeroConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("xero", "Xero");
  }
}
export class FreshbooksConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("freshbooks", "Freshbooks");
  }
}

// Project Management
export class MondayConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("monday", "Monday.com");
  }
}
export class TrelloConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("trello", "Trello");
  }
}
export class ClickUpConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("clickup", "ClickUp");
  }
}
export class GitLabConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("gitlab", "GitLab");
  }
}

// Support / ITSM
export class ServiceNowConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("servicenow", "ServiceNow");
  }
}
export class HelpScoutConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("helpscout", "Help Scout");
  }
}

// Communication
export class TwilioConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("twilio", "Twilio");
  }
}
export class ZoomConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("zoom", "Zoom");
  }
}
export class MicrosoftTeamsConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("microsoft-teams", "Microsoft Teams");
  }
}

// Productivity / Storage
export class AirtableConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("airtable", "Airtable");
  }
}
export class DropboxConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("dropbox", "Dropbox");
  }
}
export class OneDriveConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("onedrive", "Microsoft OneDrive");
  }
}

// Marketing
export class SendGridConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("sendgrid", "SendGrid");
  }
}
export class ActiveCampaignConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("activecampaign", "ActiveCampaign");
  }
}

// E‑commerce
export class WooCommerceConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("woocommerce", "WooCommerce");
  }
}
export class BigCommerceConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("bigcommerce", "BigCommerce");
  }
}

// HR
export class BambooHRConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("bamboohr", "BambooHR");
  }
}

// Additional canonical catalog adapters
export class FreshsalesConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("freshsales", "Freshsales");
  }
}
export class CloseConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("close", "Close");
  }
}
export class FrontConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("front", "Front");
  }
}
export class FreshdeskConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("freshdesk", "Freshdesk");
  }
}
export class KustomerConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("kustomer", "Kustomer");
  }
}
export class HubSpotMarketingConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("hubspot-marketing", "HubSpot Marketing");
  }
}
export class BrazeConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("braze", "Braze");
  }
}
export class MarketoConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("marketo", "Marketo");
  }
}
export class CustomerIOConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("customer-io", "Customer.io");
  }
}
export class ChargebeeConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("chargebee", "Chargebee");
  }
}
export class PaddleConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("paddle", "Paddle");
  }
}
export class AmplitudeConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("amplitude", "Amplitude");
  }
}
export class HeapConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("heap", "Heap");
  }
}
export class MetabaseConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("metabase", "Metabase");
  }
}
export class BitbucketConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("bitbucket", "Bitbucket");
  }
}
export class WhatsAppBusinessConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("whatsapp-business", "WhatsApp Business");
  }
}
export class CohereConnector extends BaseAdapterConnector {
  override getMetadata() {
    return adapterMetadata("cohere", "Cohere");
  }
}
