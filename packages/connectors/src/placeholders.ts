/**
 * Placeholder connectors — catalog entries for important tools not yet fully implemented.
 * Each extends BaseConnector with minimal getMetadata and testConnection (no-op success).
 * Replace with full implementations when wiring OAuth/sync for that provider.
 */

import {
  BaseConnector,
  ConnectorConfig,
  ConnectorMetadata,
} from "@integratewise/connector-contracts";

function placeholderMetadata(id: string, name: string): ConnectorMetadata {
  return {
    id,
    name,
    version: "0.1.0",
    apiVersion: "v1",
    capabilities: { sync: false, webhooks: false },
  };
}

/** Base placeholder class to avoid TS4094 on exported anonymous classes. */
abstract class BasePlaceholderConnector extends BaseConnector {
  constructor(config: ConnectorConfig) {
    super(config);
  }
  abstract override getMetadata(): ConnectorMetadata;
  async testConnection(): Promise<boolean> {
    return true;
  }
}

// CRM & Sales
export class PipedriveConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("pipedrive", "Pipedrive");
  }
}
export class ZohoCRMConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("zoho-crm", "Zoho CRM");
  }
}

// Accounting
export class XeroConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("xero", "Xero");
  }
}
export class FreshbooksConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("freshbooks", "Freshbooks");
  }
}

// Project Management
export class MondayConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("monday", "Monday.com");
  }
}
export class TrelloConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("trello", "Trello");
  }
}
export class ClickUpConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("clickup", "ClickUp");
  }
}
export class GitLabConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("gitlab", "GitLab");
  }
}

// Support / ITSM
export class ServiceNowConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("servicenow", "ServiceNow");
  }
}
export class HelpScoutConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("help-scout", "Help Scout");
  }
}

// Communication
export class TwilioConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("twilio", "Twilio");
  }
}
export class ZoomConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("zoom", "Zoom");
  }
}
export class MicrosoftTeamsConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("microsoft-teams", "Microsoft Teams");
  }
}

// Productivity / Storage
export class AirtableConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("airtable", "Airtable");
  }
}
export class DropboxConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("dropbox", "Dropbox");
  }
}
export class OneDriveConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("onedrive", "Microsoft OneDrive");
  }
}

// Marketing
export class SendGridConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("sendgrid", "SendGrid");
  }
}
export class ActiveCampaignConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("activecampaign", "ActiveCampaign");
  }
}

// E‑commerce
export class WooCommerceConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("woocommerce", "WooCommerce");
  }
}
export class BigCommerceConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("bigcommerce", "BigCommerce");
  }
}

// HR
export class BambooHRConnector extends BasePlaceholderConnector {
  override getMetadata() {
    return placeholderMetadata("bamboohr", "BambooHR");
  }
}
