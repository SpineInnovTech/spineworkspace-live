import type { ConnectorCatalogEntry } from "./catalog-types";
import {
    ZohoBooksConnector,
    QuickBooksConnector,
    SalesforceConnector,
    HubSpotConnector,
    ZendeskConnector,
    FreshworksConnector,
    ShopifyConnector,
    SlackConnector,
    IntercomConnector,
    MailchimpConnector,
    GoogleAnalyticsConnector,
    IndiaFilingsConnector,
    GSTPortalConnector,
    StripeConnector,
    GmailConnector,
    OutlookConnector,
    DiscordConnector,
    SegmentConnector,
    MixpanelConnector,
    NotionConnector,
    GoogleDriveConnector,
    GoogleCalendarConnector,
    CalendlyConnector,
    GitHubConnector,
    AsanaConnector,
    JiraConnector,
    LinearConnector,
    OpenAIConnector,
    AnthropicConnector,
} from "./index";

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
