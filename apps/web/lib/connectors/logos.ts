/**
 * Connector Logo Registry
 * 
 * Maps every connector ID to its exact theSVG CDN URL.
 * Source: https://thesvg.org — brand assets served via jsDelivr CDN.
 * 
 * Please review each brand's trademark policy before commercial use.
 * URLs follow: https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/{slug}/{variant}.svg
 * 
 * For dark backgrounds we prefer `light` or `mono` variants when available,
 * falling back to `default`.
 */

const CDN = "https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons"

function logo(slug: string, variant: "default" | "mono" | "light" | "dark" | "color" = "default") {
  return `${CDN}/${slug}/${variant}.svg`
}

/** Map of connector ID → { src, darkSrc } */
export const CONNECTOR_LOGOS: Record<string, { src: string; darkSrc?: string; alt: string }> = {
  // ── CRM ─────────────────────────────────────────────────────────────────────
  hubspot:        { src: logo("hubspot"),        alt: "HubSpot" },
  salesforce:     { src: logo("salesforce"),     alt: "Salesforce" },
  pipedrive:      { src: logo("pipedrive"),      alt: "Pipedrive" },
  attio:          { src: logo("attio"),           alt: "Attio" },
  "zoho-crm":     { src: logo("zoho"),           alt: "Zoho CRM" },
  freshsales:     { src: logo("freshworks"),     alt: "Freshsales" },
  close:          { src: logo("close"),          alt: "Close" },

  // ── Communication ───────────────────────────────────────────────────────────
  slack:          { src: logo("slack"),          alt: "Slack" },
  gmail:          { src: logo("gmail"),          alt: "Gmail" },
  discord:        { src: logo("discord"),        alt: "Discord" },
  teams:          { src: logo("microsoftteams"), alt: "Microsoft Teams" },
  intercom:       { src: logo("intercom"),       alt: "Intercom" },
  zendesk:        { src: logo("zendesk"),        alt: "Zendesk" },
  helpscout:      { src: logo("helpscout"),      alt: "Help Scout" },
  front:          { src: logo("frontapp"),       alt: "Front" },
  freshdesk:      { src: logo("freshdesk"),      alt: "Freshdesk" },
  twilio:         { src: logo("twilio"),         alt: "Twilio" },
  "google-meet":  { src: logo("googlemeet"),     alt: "Google Meet" },
  zoom:           { src: logo("zoom"),           alt: "Zoom" },

  // ── Productivity ────────────────────────────────────────────────────────────
  notion:         { src: logo("notion"),         alt: "Notion", darkSrc: logo("notion", "light") },
  "google-calendar": { src: logo("googlecalendar"), alt: "Google Calendar" },
  linear:         { src: logo("linear"),         alt: "Linear", darkSrc: logo("linear", "light") },
  asana:          { src: logo("asana"),          alt: "Asana" },
  todoist:        { src: logo("todoist"),        alt: "Todoist" },
  "google-drive": { src: logo("googledrive"),    alt: "Google Drive" },
  coda:           { src: logo("coda"),           alt: "Coda" },
  clickup:        { src: logo("clickup"),        alt: "ClickUp" },
  airtable:       { src: logo("airtable"),       alt: "Airtable" },
  trello:         { src: logo("trello"),         alt: "Trello" },
  jira:           { src: logo("jira"),           alt: "Jira" },
  confluence:     { src: logo("confluence"),     alt: "Confluence" },
  "ms-365":       { src: logo("microsoftoffice"),alt: "Microsoft 365" },
  box:            { src: logo("box"),            alt: "Box" },
  dropbox:        { src: logo("dropbox"),        alt: "Dropbox" },

  // ── Finance ─────────────────────────────────────────────────────────────────
  stripe:         { src: logo("stripe"),         alt: "Stripe" },
  quickbooks:     { src: logo("quickbooks"),     alt: "QuickBooks" },
  xero:           { src: logo("xero"),           alt: "Xero" },
  chargebee:      { src: logo("chargebee"),      alt: "Chargebee" },

  // ── DevOps ──────────────────────────────────────────────────────────────────
  github:         { src: logo("github"),         alt: "GitHub", darkSrc: logo("github", "light") },
  vercel:         { src: logo("vercel"),         alt: "Vercel", darkSrc: logo("vercel", "light") },
  pagerduty:      { src: logo("pagerduty"),      alt: "PagerDuty" },
  sentry:         { src: logo("sentry"),         alt: "Sentry" },
  gitlab:         { src: logo("gitlab"),         alt: "GitLab" },
  bitbucket:      { src: logo("bitbucket"),      alt: "Bitbucket" },
  "azure-devops": { src: logo("azuredevops"),    alt: "Azure DevOps" },
  jenkins:        { src: logo("jenkins"),        alt: "Jenkins" },
  datadog:        { src: logo("datadog"),        alt: "Datadog" },

  // ── Marketing ───────────────────────────────────────────────────────────────
  apollo:         { src: logo("apollo"),         alt: "Apollo.io" },
  mailchimp:      { src: logo("mailchimp"),      alt: "Mailchimp" },
  sendgrid:       { src: logo("sendgrid"),       alt: "SendGrid" },
  mixpanel:       { src: logo("mixpanel"),       alt: "Mixpanel" },
  brevo:          { src: logo("brevo"),          alt: "Brevo" },
  klaviyo:        { src: logo("klaviyo"),        alt: "Klaviyo" },
  segment:        { src: logo("segment"),        alt: "Segment" },
  amplitude:      { src: logo("amplitude"),      alt: "Amplitude" },

  // ── Data ────────────────────────────────────────────────────────────────────
  postgres:       { src: logo("postgresql"),     alt: "PostgreSQL" },
  snowflake:      { src: logo("snowflake"),      alt: "Snowflake" },
  bigquery:       { src: logo("googlebigquery"), alt: "BigQuery" },
  mongodb:        { src: logo("mongodb"),        alt: "MongoDB" },
  mysql:          { src: logo("mysql"),          alt: "MySQL" },
  redis:          { src: logo("redis"),          alt: "Redis" },

  // ── AI ──────────────────────────────────────────────────────────────────────
  openai:         { src: logo("openai"),         alt: "OpenAI", darkSrc: logo("openai", "light") },
  anthropic:      { src: logo("anthropic"),      alt: "Anthropic", darkSrc: logo("anthropic", "light") },
  huggingface:    { src: logo("huggingface"),    alt: "Hugging Face" },
  perplexity:     { src: logo("perplexity"),     alt: "Perplexity" },
  cohere:         { src: logo("cohere"),         alt: "Cohere" },
  mistral:        { src: logo("mistral"),        alt: "Mistral AI" },

  // ── Infrastructure ──────────────────────────────────────────────────────────
  cloudflare:     { src: logo("cloudflare"),     alt: "Cloudflare" },
  aws:            { src: logo("amazonaws"),      alt: "AWS" },
  supabase:       { src: logo("supabase"),       alt: "Supabase" },
  neon:           { src: logo("neon"),           alt: "Neon" },
  upstash:        { src: logo("upstash"),        alt: "Upstash" },
  n8n:            { src: logo("n8n"),            alt: "n8n", darkSrc: logo("n8n", "light") },
  zapier:         { src: logo("zapier"),         alt: "Zapier" },
  make:           { src: logo("make"),           alt: "Make" },
  netlify:        { src: logo("netlify"),        alt: "Netlify" },
  "google-cloud": { src: logo("googlecloud"),   alt: "Google Cloud" },
  azure:          { src: logo("microsoftazure"),  alt: "Azure" },
}

/**
 * Returns the logo URL for a connector.
 * `dark` param picks the darkSrc (light-on-dark variant) if available.
 */
export function getConnectorLogo(id: string, dark = true): { src: string; alt: string } | null {
  const entry = CONNECTOR_LOGOS[id]
  if (!entry) return null
  return {
    src: dark && entry.darkSrc ? entry.darkSrc : entry.src,
    alt: entry.alt,
  }
}
