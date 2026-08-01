const CDN_BASE =
  'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons'

const logoSlugs: Record<string, string> = {
  airtable: 'airtable',
  asana: 'asana',
  'bigquery': 'google-bigquery',
  box: 'box',
  brex: 'brex',
  circleci: 'circleci',
  coda: 'coda',
  discord: 'discord',
  dropbox: 'dropbox',
  'google-drive': 'google-drive',
  github: 'github',
  gitlab: 'gitlab',
  'help-scout': 'help-scout',
  hubspot: 'hubspot',
  intercom: 'intercom',
  jira: 'jira',
  linear: 'linear',
  'microsoft-teams': 'microsoft-teams',
  'monday-com': 'monday',
  mysql: 'mysql',
  notion: 'notion',
  onedrive: 'microsoft-onedrive',
  pipedrive: 'pipedrive',
  postgres: 'postgresql',
  quickbooks: 'quickbooks',
  salesforce: 'salesforce',
  sentry: 'sentry',
  slack: 'slack',
  snowflake: 'snowflake',
  stripe: 'stripe',
  telegram: 'telegram',
  trello: 'trello',
  xero: 'xero',
  zendesk: 'zendesk',
  'zoho-crm': 'zoho',
}

interface BrandLogoProps {
  id: string
  name: string
}

export function BrandLogo({ id, name }: BrandLogoProps) {
  const slug = logoSlugs[id]

  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background p-2 shadow-sm">
      {slug ? (
        <img
          src={`${CDN_BASE}/${slug}/default.svg`}
          alt={`${name} logo`}
          width={24}
          height={24}
          loading="lazy"
          className="size-6 object-contain"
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
  )
}
