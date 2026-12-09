type Guide = {
  location: string;
  steps: readonly string[];
  snippet?: (endpoint: string) => string;
};

const name = "spine-network";
const json = (value: object) => JSON.stringify(value, null, 2);
const guides: Record<string, Guide> = {
  cursor: {
    location: "Cursor Settings / MCP",
    steps: ["Add Spine in your project or user MCP configuration, or use the Cursor installer below.", "Enable the server and complete its sign-in prompt in Cursor."],
    snippet: (url) => json({ mcpServers: { [name]: { url } } }),
  },
  codex: {
    location: "Codex CLI / ~/.codex/config.toml",
    steps: ["Add the server to your Codex configuration and reload the client.", "Authenticate when prompted, then use /mcp to inspect what Codex can access."],
    snippet: (url) => `[mcp_servers.${name}]\nurl = ${JSON.stringify(url)}`,
  },
  "claude-code": {
    location: "Claude Code / project .mcp.json",
    steps: ["Merge this entry into your project's mcpServers configuration.", "Open /mcp in Claude Code and authenticate Spine Network."],
    snippet: (url) => json({ mcpServers: { [name]: { type: "http", url } } }),
  },
  opencode: {
    location: "OpenCode / opencode.json",
    steps: ["Merge this entry into the mcp section of your OpenCode config.", "Reload OpenCode and run opencode mcp auth spine-network to authorize."],
    snippet: (url) => json({ mcp: { [name]: { type: "remote", enabled: true, url } } }),
  },
  "claude-desktop": {
    location: "Claude Desktop / Settings / Connectors",
    steps: ["Choose Add custom connector where your plan and workspace allow it.", "Name it Spine Network, paste the MCP URL, and follow Claude's consent prompt."],
  },
  "openai-chatgpt": {
    location: "ChatGPT / Settings / Apps or Connectors",
    steps: ["Create a custom MCP app if your workspace allows custom apps.", "Name it Spine Network, paste the MCP URL, and follow ChatGPT's consent prompt."],
  },
  grok: {
    location: "Grok / Connectors",
    steps: ["Choose New Connector, then Custom.", "Name it Spine Network, paste the MCP URL, and complete consent in Grok."],
  },
};

/** The compile-time binding is an origin or the canonical /mcp endpoint, never an auth URL. */
export function hostMcpEndpoint(binding: string): string | null {
  try {
    const url = new URL(binding);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || !/^\/(?:mcp\/?)?$/.test(url.pathname)) return null;
    return `${url.origin}/mcp`;
  } catch {
    return null;
  }
}

export function getHostSetup(id: string, endpoint: string) {
  const url = hostMcpEndpoint(endpoint);
  if (!url || !Object.hasOwn(guides, id)) return null;
  const { location, steps, snippet } = guides[id];
  const cursorParams = id === "cursor" ? new URLSearchParams({ name, config: btoa(JSON.stringify({ url })) }) : null;
  return {
    location,
    steps,
    snippet: snippet?.(url),
    // Cursor's documented installer opens the host, which still owns sign-in and consent.
    installUrl: cursorParams ? `https://cursor.com/en/install-mcp?${cursorParams}` : null,
  };
}
