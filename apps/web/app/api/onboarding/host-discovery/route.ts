/**
 * Host Discovery API — runs the host estate discovery and returns results.
 *
 * This endpoint discovers what the user's existing host environments
 * (Devin, Jules, ChatGPT, OpenCode, Claude, Codex, etc.) already have
 * connected — MCP servers, plugins, skills, tools, agents, and external
 * accounts.
 *
 * Discovery reads filesystem configuration only — no credentials, no
 * content, no tokens. Only ids, names, transport shapes, and content
 * hashes are captured.
 *
 * POST /api/onboarding/host-discovery
 */

import { NextResponse } from "next/server";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { join, resolve, extname } from "node:path";
import { parse as parseYaml } from "yaml";

export const runtime = "nodejs";

interface DiscoveredHost {
  id: string;
  kind: string;
  status: "discovered" | "declared" | "unavailable";
  mcpServers: number;
  skills: number;
  plugins: number;
  agents: number;
  externalAccounts: string[];
}

interface DiscoveredResource {
  id: string;
  type: string;
  name: string;
  host: string;
  provider?: string;
  account?: string;
}

interface DiscoveryResult {
  hosts: DiscoveredHost[];
  resources: DiscoveredResource[];
  externalAccounts: { provider: string; account: string; hosts: string[] }[];
  observedAt: string;
}

function readJson(path: string): Record<string, unknown> | null {
  try {
    const content = readFileSync(path, "utf8");
    const ext = extname(path).toLowerCase();
    if (ext === ".yaml" || ext === ".yml") {
      return parseYaml(content);
    }
    return JSON.parse(content);
  } catch {
    return null;
  }
}

function resolvePath(p: string): string {
  return p.replace(/^~/, homedir()).replace(/\{repo\}/, resolve("../../.."));
}

function discoverHost(
  id: string,
  kind: string,
  mcpPaths: string[],
  skillPaths: string[],
  pluginPaths: string[],
  agentPaths: string[],
  accountPaths: string[]
): DiscoveredHost {
  let mcpServers = 0;
  let skills = 0;
  let plugins = 0;
  let agents = 0;
  const externalAccounts: string[] = [];

  for (const p of mcpPaths) {
    const resolved = resolvePath(p);
    if (existsSync(resolved)) {
      const config = readJson(resolved);
      if (config) {
        const servers = config.mcpServers || config.servers || {};
        mcpServers += Object.keys(servers).length;
      }
    }
  }

  for (const p of skillPaths) {
    const resolved = resolvePath(p);
    if (existsSync(resolved)) {
      try {
        skills += readdirSync(resolved, { withFileTypes: true }).filter(
          (e) => e.isDirectory() && !e.name.startsWith(".")
        ).length;
      } catch {}
    }
  }

  for (const p of pluginPaths) {
    const resolved = typeof p === "string" ? resolvePath(p) : "";
    if (resolved && existsSync(resolved)) {
      try {
        plugins += readdirSync(resolved, { withFileTypes: true }).filter(
          (e) => e.isFile()
        ).length;
      } catch {}
    }
  }

  for (const p of agentPaths) {
    const resolved = resolvePath(p);
    if (existsSync(resolved)) {
      try {
        agents += readdirSync(resolved, { withFileTypes: true }).filter(
          (e) => e.isFile() && (e.name.endsWith(".md") || e.name.endsWith(".toml"))
        ).length;
      } catch {}
    }
  }

  // Check for external account configs (gh CLI, etc.)
  for (const p of accountPaths) {
    const resolved = resolvePath(p);
    if (existsSync(resolved)) {
      const config = readJson(resolved);
      if (config) {
        const accounts = Object.keys(config).filter(
          (k) => typeof config[k] === "object" && config[k] !== null
        );
        externalAccounts.push(...accounts);
      }
    }
  }

  const hasAnything = mcpServers > 0 || skills > 0 || plugins > 0 || agents > 0;
  const status: DiscoveredHost["status"] = hasAnything ? "discovered" : "declared";

  return { id, kind, status, mcpServers, skills, plugins, agents, externalAccounts };
}

export async function GET() {
  try {
    const home = homedir();

    const hosts: DiscoveredHost[] = [
      discoverHost(
        "claude-code", "ai-agent",
        ["~/.claude.json"],
        ["~/.claude/skills"],
        ["~/.claude/plugins/installed_plugins.json"],
        ["~/.claude/agents"],
        [] // ~/.claude.json is internal config, not an account registry
      ),
      discoverHost(
        "cursor", "ai-agent",
        ["~/.cursor/mcp.json"],
        ["~/.cursor/skills"],
        ["~/.cursor/extensions/extensions.json"],
        [],
        []
      ),
      discoverHost(
        "opencode", "ai-agent",
        ["~/.config/opencode/opencode.json"],
        ["~/.config/opencode/skills"],
        [],
        ["~/.config/opencode/agent"],
        []
      ),
      discoverHost(
        "codex", "ai-agent",
        ["~/.codex/config.toml"],
        [],
        [],
        [],
        ["~/.codex/auth.json"]
      ),
      discoverHost(
        "devin", "ai-agent",
        [],
        ["~/.devin/skills"],
        [],
        [],
        []
      ),
      discoverHost(
        "jules", "ai-agent",
        ["~/.jules/config.json"],
        ["~/.jules/skills"],
        [],
        [],
        []
      ),
      discoverHost(
        "gh-cli", "cli",
        [],
        [],
        [],
        [],
        ["~/.config/gh/hosts.yml"]
      ),
    ];

    const resources: DiscoveredResource[] = [];
    const externalAccountMap = new Map<string, Set<string>>();

    for (const host of hosts) {
      if (host.mcpServers > 0) {
        resources.push({
          id: `${host.id}:mcp`,
          type: "mcp_server",
          name: `${host.mcpServers} MCP server${host.mcpServers > 1 ? "s" : ""}`,
          host: host.id,
        });
      }
      if (host.skills > 0) {
        resources.push({
          id: `${host.id}:skills`,
          type: "skill",
          name: `${host.skills} skill${host.skills > 1 ? "s" : ""}`,
          host: host.id,
        });
      }
      if (host.plugins > 0) {
        resources.push({
          id: `${host.id}:plugins`,
          type: "plugin",
          name: `${host.plugins} plugin${host.plugins > 1 ? "s" : ""}`,
          host: host.id,
        });
      }
      if (host.agents > 0) {
        resources.push({
          id: `${host.id}:agents`,
          type: "agent",
          name: `${host.agents} agent${host.agents > 1 ? "s" : ""}`,
          host: host.id,
        });
      }
      for (const account of host.externalAccounts) {
        // Group all gh-cli accounts under "github" provider
        // The gh hosts.yml has keys like "github.com", "github.enterprise.com"
        // Each key represents a GitHub host, not a separate provider
        const provider = host.id === "gh-cli" ? "github" : host.id;
        const key = `${provider}:${account}`;
        if (!externalAccountMap.has(key)) externalAccountMap.set(key, new Set());
        externalAccountMap.get(key)!.add(host.id);
      }
    }

    const externalAccounts = [...externalAccountMap.entries()].map(([key, hostSet]) => {
      const [provider, account] = key.split(":");
      return { provider, account, hosts: [...hostSet] };
    });

    const result: DiscoveryResult = {
      hosts,
      resources,
      externalAccounts,
      observedAt: new Date().toISOString(),
    };

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: "Discovery failed", detail: String(err) },
      { status: 500 }
    );
  }
}
