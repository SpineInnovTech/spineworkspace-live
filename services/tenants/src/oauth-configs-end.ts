// Flow B - Context (13 connectors)
  "notion": NOTION_OAUTH,
  "google-drive": GOOGLE_DRIVE_OAUTH,
  "dropbox": DROPBOX_OAUTH,
  "onedrive": ONEDRIVE_OAUTH,
  "airtable": AIRTABLE_OAUTH,
  "calendly": CALENDLY_OAUTH,
  
  // Flow C - AI (3 connectors)
  "ai-chat": AI_CHAT_OAUTH,
  "mcp": MCP_OAUTH,
  "openai": OPENAI_OAUTH,
  
  // Design Connectors (1 - NEW)
  "figma": FIGMA_OAUTH,
};

// Helper functions
export function getOAuthConfig(provider: string): OAuthConfig | undefined {
  return OAUTH_REGISTRY[provider];
}

export function getAllOAuthConfigs(): OAuthConfig[] {
  return Object.values(OAUTH_REGISTRY);
}

export function getOAuthConfigsByFlow(flowType: "A" | "B" | "C"): OAuthConfig[] {
  return Object.values(OAUTH_REGISTRY).filter(config => config.flowType === flowType);
}

export function getOAuthConfigsByCategory(category: string): OAuthConfig[] {
  return Object.values(OAUTH_REGISTRY).filter(config => config.category === category);
}

// Statistics
export const OAUTH_STATS = {
  total: Object.keys(OAUTH_REGISTRY).length,
  flowA: getOAuthConfigsByFlow("A").length,
  flowB: getOAuthConfigsByFlow("B").length,
  flowC: getOAuthConfigsByFlow("C").length,
  byCategory: {
    crm: getOAuthConfigsByCategory("crm").length,
    support: getOAuthConfigsByCategory("support").length,
    billing: getOAuthConfigsByCategory("billing").length,
    marketing: getOAuthConfigsByCategory("marketing").length,
    analytics: getOAuthConfigsByCategory("analytics").length,
    project: getOAuthConfigsByCategory("project").length,
    engineering: getOAuthConfigsByCategory("engineering").length,
    commerce: getOAuthConfigsByCategory("commerce").length,
    hr: getOAuthConfigsByCategory("hr").length,
    communication: getOAuthConfigsByCategory("communication").length,
    productivity: getOAuthConfigsByCategory("productivity").length,
    design: getOAuthConfigsByCategory("design").length, // NEW
  },
  byAuthType: {
    oauth2: Object.values(OAUTH_REGISTRY).filter(c => c.authType === "oauth2").length,
    oauth1: Object.values(OAUTH_REGISTRY).filter(c => c.authType === "oauth1").length,
    apikey: Object.values(OAUTH_REGISTRY).filter(c => c.authType === "apikey").length,
    token: Object.values(OAUTH_REGISTRY).filter(c => c.authType === "token").length,
  },
};