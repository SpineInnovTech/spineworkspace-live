const CDN_BASE = "https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons";

const logoSlugs: Record<string, string> = {
  airtable: "airtable",
  asana: "asana",
  bigquery: "google-bigquery",
  box: "box",
  brex: "brex",
  circleci: "circleci",
  coda: "coda",
  discord: "discord",
  dropbox: "dropbox",
  "google-drive": "google-drive",
  github: "github",
  gitlab: "gitlab",
  "help-scout": "help-scout",
  hubspot: "hubspot",
  intercom: "intercom",
  jira: "jira",
  linear: "linear",
  "microsoft-teams": "microsoft-teams",
  "monday-com": "monday",
  mysql: "mysql",
  notion: "notion",
  onedrive: "microsoft-onedrive",
  pipedrive: "pipedrive",
  postgres: "postgresql",
  quickbooks: "quickbooks",
  salesforce: "salesforce",
  sentry: "sentry",
  slack: "slack",
  snowflake: "snowflake",
  stripe: "stripe",
  telegram: "telegram",
  trello: "trello",
  xero: "xero",
  zendesk: "zendesk",
  "zoho-crm": "zoho",
};

interface BrandLogoProps {
  id: string;
  name: string;
  /** 'sm' renders a 7×7 container with 16px image; default is 10×10 with 24px image */
  size?: "sm" | "md";
}

export function BrandLogo({ id, name, size = "md" }: BrandLogoProps) {
  const slug = logoSlugs[id];
  const containerCls =
    size === "sm"
      ? "flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-background p-1.5"
      : "flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background p-2 shadow-sm";
  const imgCls = size === "sm" ? "size-4 object-contain" : "size-6 object-contain";
  const imgSize = size === "sm" ? 16 : 24;

  return (
    <span className={containerCls}>
      {slug ? (
        <img
          src={`${CDN_BASE}/${slug}/default.svg`}
          alt={`${name} logo`}
          width={imgSize}
          height={imgSize}
          loading="lazy"
          className={imgCls}
        />
      ) : (
        <span
          aria-hidden="true"
          className="font-mono text-xs font-semibold uppercase text-muted-foreground"
        >
          {name.slice(0, 2)}
        </span>
      )}
    </span>
  );
}
