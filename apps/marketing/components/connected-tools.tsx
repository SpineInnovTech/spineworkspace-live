import Image from "next/image";

const LOGO_BY_TOOL: Record<string, string> = {
  airtable: "/logos/airtable.svg",
  asana: "/logos/asana.svg",
  github: "/logos/github.svg",
  gmail: "/logos/gmail.svg",
  hubspot: "/logos/hubspot.svg",
  intercom: "/logos/intercom.svg",
  jira: "/logos/jira.svg",
  notion: "/logos/notion.svg",
  salesforce: "/logos/salesforce.svg",
  slack: "/logos/slack.svg",
  stripe: "/logos/stripe.svg",
  zendesk: "/logos/zendesk.svg",
  "google drive": "/logos/googledrive.svg",
  "microsoft teams": "/logos/ms-teams.svg",
  quickbooks: "/logos/quickbooks.svg",
};

export function ConnectedTools({ tools }: { tools: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tools.map((tool) => {
        const src = LOGO_BY_TOOL[tool.trim().toLowerCase()];
        return (
          <span
            key={tool}
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-[13px] font-medium tracking-[-0.02em] text-white/60"
          >
            {src ? (
              <Image src={src} alt="" width={16} height={16} aria-hidden className="h-4 w-4" />
            ) : null}
            {tool}
          </span>
        );
      })}
    </div>
  );
}
