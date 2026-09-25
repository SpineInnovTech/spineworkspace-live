/**
 * Host Logo Registry
 *
 * Maps host adapter IDs to real product logos.
 * Uses the same theSVG CDN as CONNECTOR_LOGOS.
 *
 * Source: https://thesvg.org — brand assets served via jsDelivr CDN.
 */

const CDN = "https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons";

function logo(slug: string, variant: "default" | "mono" | "light" | "dark" | "color" = "default") {
  return `${CDN}/${slug}/${variant}.svg`;
}

export const HOST_LOGOS: Record<string, { src: string; darkSrc?: string; alt: string }> = {
  // ── AI Agents ────────────────────────────────────────────────────────────────
  "claude-code": { src: logo("anthropic"), alt: "Claude Code", darkSrc: logo("anthropic", "light") },
  "claude-desktop": { src: logo("anthropic"), alt: "Claude", darkSrc: logo("anthropic", "light") },
  "claude": { src: logo("anthropic"), alt: "Claude", darkSrc: logo("anthropic", "light") },
  "chatgpt": { src: logo("openai"), alt: "ChatGPT", darkSrc: logo("openai", "light") },
  "openai": { src: logo("openai"), alt: "OpenAI", darkSrc: logo("openai", "light") },
  "devin": { src: logo("devin", "color"), alt: "Devin" },
  "jules": { src: logo("google", "color"), alt: "Jules (Google)" },
  "codex": { src: logo("openai"), alt: "Codex", darkSrc: logo("openai", "light") },
  "opencode": { src: logo("opencode", "color"), alt: "OpenCode" },
  "cursor": { src: logo("cursor", "color"), alt: "Cursor" },
  "windsurf": { src: logo("windsurf", "color"), alt: "Windsurf" },

  // ── Editors ──────────────────────────────────────────────────────────────────
  "zed": { src: logo("zed", "color"), alt: "Zed" },
  "vscode": { src: logo("visualstudiocode"), alt: "VS Code" },

  // ── CLI Tools ────────────────────────────────────────────────────────────────
  "gh-cli": { src: logo("github"), alt: "GitHub CLI", darkSrc: logo("github", "light") },

  // ── Platforms ────────────────────────────────────────────────────────────────
  "workspace": { src: logo("github"), alt: "Repository", darkSrc: logo("github", "light") },

  // ── Providers (for external accounts) ────────────────────────────────────────
  "github": { src: logo("github"), alt: "GitHub", darkSrc: logo("github", "light") },
  "gitlab": { src: logo("gitlab"), alt: "GitLab" },
  "bitbucket": { src: logo("bitbucket"), alt: "Bitbucket" },
  "salesforce": { src: logo("salesforce"), alt: "Salesforce" },
  "hubspot": { src: logo("hubspot"), alt: "HubSpot" },
  "stripe": { src: logo("stripe"), alt: "Stripe" },
  "slack": { src: logo("slack"), alt: "Slack" },
  "notion": { src: logo("notion"), alt: "Notion", darkSrc: logo("notion", "light") },
  "linear": { src: logo("linear"), alt: "Linear", darkSrc: logo("linear", "light") },
  "jira": { src: logo("jira"), alt: "Jira" },
  "vercel": { src: logo("vercel"), alt: "Vercel", darkSrc: logo("vercel", "light") },
  "cloudflare": { src: logo("cloudflare"), alt: "Cloudflare" },
  "aws": { src: logo("amazonaws"), alt: "AWS" },
  "google": { src: logo("google", "color"), alt: "Google" },
  "perplexity": { src: logo("perplexity"), alt: "Perplexity" },
  "apollo": { src: logo("apollo"), alt: "Apollo.io" },
  "infisical": { src: logo("infisical", "color"), alt: "Infisical" },
};

// ── Domain Logos (for landing pages) ──────────────────────────────────────────

export const DOMAIN_LOGOS: Record<string, { src: string; darkSrc?: string; alt: string }> = {
  "sales": { src: logo("salesforce"), alt: "Sales" },
  "salesops": { src: logo("salesforce"), alt: "Sales" },
  "marketing": { src: logo("hubspot"), alt: "Marketing" },
  "finance": { src: logo("stripe"), alt: "Finance" },
  "product-engineering": { src: logo("github"), alt: "Product Engineering", darkSrc: logo("github", "light") },
  "productengineering": { src: logo("github"), alt: "Product Engineering", darkSrc: logo("github", "light") },
  "service": { src: logo("zendesk"), alt: "Service" },
  "revops": { src: logo("salesforce"), alt: "Revenue Operations" },
  "account-success": { src: logo("salesforce"), alt: "Customer Success" },
  "customersuccess": { src: logo("salesforce"), alt: "Customer Success" },
  "it-admin": { src: logo("cloudflare"), alt: "IT Administration" },
  "it": { src: logo("cloudflare"), alt: "IT Administration" },
  "procurement": { src: logo("notion"), alt: "Procurement", darkSrc: logo("notion", "light") },
  "bizops": { src: logo("notion"), alt: "Business Operations", darkSrc: logo("notion", "light") },
  "businessops": { src: logo("notion"), alt: "Business Operations", darkSrc: logo("notion", "light") },
  "leads": { src: logo("salesforce"), alt: "Leads" },
  "personal": { src: logo("notion"), alt: "Personal", darkSrc: logo("notion", "light") },
  "education": { src: logo("google", "color"), alt: "Education" },
  "student-teacher": { src: logo("google", "color"), alt: "Education" },
};

/**
 * Returns the logo URL for a host adapter.
 */
export function getHostLogo(id: string, dark = true): { src: string; alt: string } | null {
  const entry = HOST_LOGOS[id];
  if (!entry) return null;
  return {
    src: dark && entry.darkSrc ? entry.darkSrc : entry.src,
    alt: entry.alt,
  };
}

/**
 * Returns the logo URL for a domain landing page.
 */
export function getDomainLogo(id: string, dark = true): { src: string; alt: string } | null {
  const entry = DOMAIN_LOGOS[id];
  if (!entry) return null;
  return {
    src: dark && entry.darkSrc ? entry.darkSrc : entry.src,
    alt: entry.alt,
  };
}
