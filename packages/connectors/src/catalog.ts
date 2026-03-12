import type { ConnectorCatalogEntry } from "./catalog-types";
import { ZohoBooksConnector } from "./accounting/zoho-books";
import { QuickBooksConnector } from "./accounting/quickbooks";
import { StripeConnector } from "./accounting/stripe";
import { SalesforceConnector } from "./crm/salesforce";
import { HubSpotConnector } from "./crm/hubspot";
import { ZendeskConnector } from "./support/zendesk";
import { FreshworksConnector } from "./support/freshworks";
import { ShopifyConnector } from "./ecommerce/shopify";
import { SlackConnector } from "./communication/slack";
import { IntercomConnector } from "./communication/intercom";
import { GmailConnector } from "./communication/gmail";
import { OutlookConnector } from "./communication/outlook";
import { DiscordConnector } from "./communication/discord";
import { MailchimpConnector } from "./marketing/mailchimp";
import { SegmentConnector } from "./marketing/segment";
import { GoogleAnalyticsConnector } from "./analytics/google-analytics";
import { MixpanelConnector } from "./analytics/mixpanel";
import { IndiaFilingsConnector } from "./compliance/indiafilings";
import { GSTPortalConnector } from "./compliance/gst-portal";
import { JiraConnector } from "./project-management/jira";
import { LinearConnector } from "./project-management/linear";
import { GitHubConnector } from "./project-management/github";
import { AsanaConnector } from "./project-management/asana";
import { NotionConnector } from "./productivity/notion";
import { GoogleDriveConnector } from "./productivity/google-drive";
import { GoogleCalendarConnector } from "./productivity/google-calendar";
import { CalendlyConnector } from "./productivity/calendly";
import { OpenAIConnector } from "./ai/openai";
import { AnthropicConnector } from "./ai/anthropic";
import {
    PipedriveConnector,
    ZohoCRMConnector,
    XeroConnector,
    FreshbooksConnector,
    MondayConnector,
    TrelloConnector,
    ClickUpConnector,
    GitLabConnector,
    ServiceNowConnector,
    HelpScoutConnector,
    TwilioConnector,
    ZoomConnector,
    MicrosoftTeamsConnector,
    AirtableConnector,
    DropboxConnector,
    OneDriveConnector,
    SendGridConnector,
    ActiveCampaignConnector,
    WooCommerceConnector,
    BigCommerceConnector,
    BambooHRConnector,
} from "./placeholders";

export const CONNECTOR_CATALOG: ConnectorCatalogEntry[] = [
    // ---- Accounting / Finance ----
    { id: "zoho-books", name: "Zoho Books", category: "accounting", domain: "finance", authType: "oauth", class: ZohoBooksConnector },
    { id: "quickbooks", name: "QuickBooks", category: "accounting", domain: "finance", authType: "oauth", class: QuickBooksConnector },
    { id: "stripe", name: "Stripe", category: "payments", domain: "finance", authType: "api_key", class: StripeConnector },

    // ---- CRM ----
    { id: "salesforce", name: "Salesforce", category: "crm", domain: "crm", authType: "oauth", class: SalesforceConnector },
    { id: "hubspot", name: "HubSpot", category: "crm", domain: "crm", authType: "oauth", class: HubSpotConnector },

    // ---- Support ----
    { id: "zendesk", name: "Zendesk", category: "support", domain: "support", authType: "oauth", class: ZendeskConnector },
    { id: "freshworks", name: "Freshworks", category: "support", domain: "support", authType: "oauth", class: FreshworksConnector },

    // ---- E-Commerce ----
    { id: "shopify", name: "Shopify", category: "ecommerce", domain: "commerce", authType: "oauth", class: ShopifyConnector },

    // ---- Communication ----
    { id: "slack", name: "Slack", category: "communication", domain: "communication", authType: "oauth", class: SlackConnector },
    { id: "intercom", name: "Intercom", category: "communication", domain: "communication", authType: "oauth", class: IntercomConnector },
    { id: "gmail", name: "Gmail", category: "email", domain: "communication", authType: "oauth", class: GmailConnector },
    { id: "outlook", name: "Microsoft Outlook", category: "email", domain: "communication", authType: "oauth", class: OutlookConnector },
    { id: "discord", name: "Discord", category: "messaging", domain: "communication", authType: "oauth", class: DiscordConnector },

    // ---- Marketing ----
    { id: "mailchimp", name: "Mailchimp", category: "marketing", domain: "marketing", authType: "oauth", class: MailchimpConnector },
    { id: "segment", name: "Segment", category: "cdp", domain: "marketing", authType: "api_key", class: SegmentConnector },

    // ---- Analytics ----
    { id: "google-analytics", name: "Google Analytics 4", category: "analytics", domain: "analytics", authType: "oauth", class: GoogleAnalyticsConnector },
    { id: "mixpanel", name: "Mixpanel", category: "product_analytics", domain: "analytics", authType: "api_key", class: MixpanelConnector },

    // ---- Compliance ----
    { id: "indiafilings", name: "IndiaFilings", category: "compliance", domain: "compliance", authType: "api_key", class: IndiaFilingsConnector },
    { id: "gst-portal", name: "GST Portal", category: "compliance", domain: "compliance", authType: "api_key", class: GSTPortalConnector },

    // ---- Project Management / Engineering ----
    { id: "jira", name: "Jira", category: "project_management", domain: "engineering", authType: "oauth", class: JiraConnector },
    { id: "linear", name: "Linear", category: "project_management", domain: "engineering", authType: "oauth", class: LinearConnector },
    { id: "github", name: "GitHub", category: "source_control", domain: "engineering", authType: "oauth", class: GitHubConnector },
    { id: "asana", name: "Asana", category: "project_management", domain: "engineering", authType: "oauth", class: AsanaConnector },

    // ---- Productivity ----
    { id: "notion", name: "Notion", category: "docs", domain: "productivity", authType: "oauth", class: NotionConnector },
    { id: "google-drive", name: "Google Drive", category: "storage", domain: "productivity", authType: "oauth", class: GoogleDriveConnector },
    { id: "google-calendar", name: "Google Calendar", category: "calendar", domain: "productivity", authType: "oauth", class: GoogleCalendarConnector },
    { id: "calendly", name: "Calendly", category: "scheduling", domain: "productivity", authType: "oauth", class: CalendlyConnector },

    // ---- AI ----
    { id: "openai", name: "OpenAI", category: "llm", domain: "ai", authType: "api_key", class: OpenAIConnector },
    { id: "anthropic", name: "Anthropic", category: "llm", domain: "ai", authType: "api_key", class: AnthropicConnector },

    // ---- Placeholder connectors (catalog-only until full implementation) ----
    // CRM
    { id: "pipedrive", name: "Pipedrive", category: "crm", domain: "crm", authType: "oauth", class: PipedriveConnector },
    { id: "zoho-crm", name: "Zoho CRM", category: "crm", domain: "crm", authType: "oauth", class: ZohoCRMConnector },
    // Accounting
    { id: "xero", name: "Xero", category: "accounting", domain: "finance", authType: "oauth", class: XeroConnector },
    { id: "freshbooks", name: "Freshbooks", category: "accounting", domain: "finance", authType: "oauth", class: FreshbooksConnector },
    // Project Management / Engineering
    { id: "monday", name: "Monday.com", category: "project_management", domain: "engineering", authType: "oauth", class: MondayConnector },
    { id: "trello", name: "Trello", category: "project_management", domain: "engineering", authType: "oauth", class: TrelloConnector },
    { id: "clickup", name: "ClickUp", category: "project_management", domain: "engineering", authType: "oauth", class: ClickUpConnector },
    { id: "gitlab", name: "GitLab", category: "source_control", domain: "engineering", authType: "oauth", class: GitLabConnector },
    // Support / ITSM
    { id: "servicenow", name: "ServiceNow", category: "itsm", domain: "support", authType: "oauth", class: ServiceNowConnector },
    { id: "help-scout", name: "Help Scout", category: "support", domain: "support", authType: "oauth", class: HelpScoutConnector },
    // Communication
    { id: "twilio", name: "Twilio", category: "communication", domain: "communication", authType: "api_key", class: TwilioConnector },
    { id: "zoom", name: "Zoom", category: "communication", domain: "communication", authType: "oauth", class: ZoomConnector },
    { id: "microsoft-teams", name: "Microsoft Teams", category: "communication", domain: "communication", authType: "oauth", class: MicrosoftTeamsConnector },
    // Productivity / Storage
    { id: "airtable", name: "Airtable", category: "productivity", domain: "productivity", authType: "oauth", class: AirtableConnector },
    { id: "dropbox", name: "Dropbox", category: "storage", domain: "productivity", authType: "oauth", class: DropboxConnector },
    { id: "onedrive", name: "Microsoft OneDrive", category: "storage", domain: "productivity", authType: "oauth", class: OneDriveConnector },
    // Marketing
    { id: "sendgrid", name: "SendGrid", category: "marketing", domain: "marketing", authType: "api_key", class: SendGridConnector },
    { id: "activecampaign", name: "ActiveCampaign", category: "marketing", domain: "marketing", authType: "api_key", class: ActiveCampaignConnector },
    // E‑commerce
    { id: "woocommerce", name: "WooCommerce", category: "ecommerce", domain: "commerce", authType: "api_key", class: WooCommerceConnector },
    { id: "bigcommerce", name: "BigCommerce", category: "ecommerce", domain: "commerce", authType: "oauth", class: BigCommerceConnector },
    // HR
    { id: "bamboohr", name: "BambooHR", category: "hr", domain: "hr", authType: "api_key", class: BambooHRConnector },
];

/** Serializable catalog for API responses (no class reference). */
export function getSerializableCatalog(): Array<{ id: string; name: string; domain: string; category: string; authType: string; departments?: string[]; industries?: string[] }> {
    return CONNECTOR_CATALOG.map((c) => ({
        id: c.id,
        name: c.name,
        domain: c.domain,
        category: c.category,
        authType: c.authType,
        ...(c.departments?.length ? { departments: c.departments } : {}),
        ...(c.industries?.length ? { industries: c.industries } : {}),
    }));
}
