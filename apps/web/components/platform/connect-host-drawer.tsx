"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Monitor, RefreshCw } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useConnectedEcosystem } from "@/lib/platform/connected-ecosystem-client";
import type { SupportedHostType } from "@spineworkspace/contracts";
import { cn } from "@/lib/utils";

export interface ConnectHostDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialHost?: SupportedHostType;
  /** Compatibility props are not authorization and are never copied into host credentials. */
  workspaceId?: string;
  tenantId?: string;
  organizationId?: string;
  clientId?: string;
  accountId?: string;
}
const HOSTS: { id: SupportedHostType; name: string; url?: string; aliases: string[] }[] = [
  { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com", aliases: ["chatgpt", "openai-chatgpt"] },
  { id: "claude", name: "Claude", url: "https://claude.ai", aliases: ["claude", "claude-desktop", "claude-code"] },
  { id: "cursor", name: "Cursor", url: "https://cursor.com", aliases: ["cursor"] },
  { id: "devin", name: "Devin", url: "https://app.devin.ai", aliases: ["devin"] },
  { id: "windsurf", name: "Windsurf", url: "https://windsurf.com", aliases: ["windsurf"] },
  { id: "generic_mcp", name: "Other MCP client", aliases: ["generic_mcp"] },
];

// Reuse the verified local marketing assets. Unknown products get a neutral
// host icon, never a guessed brand URL or a broken image placeholder.
const LOCAL_HOST_LOGOS: Partial<Record<SupportedHostType, string>> = {
  chatgpt: "/images/hosts/openai.svg",
  claude: "/images/hosts/anthropic.svg",
};
function HostLogo({ hostId }: { hostId: SupportedHostType }) {
  const [failed, setFailed] = useState(false);
  const src = LOCAL_HOST_LOGOS[hostId];
  return src && !failed
    ? <img src={src} alt="" width={20} height={20} onError={() => setFailed(true)} className="h-5 w-5 shrink-0 object-contain brightness-0 dark:invert" />
    : <Monitor aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground" />;
}

export function configuredHostMcpEndpoint(): string | null {
  try {
    // Build scripts already pin this public Gateway origin for TEST and production.
    // Missing local/preview configuration must never silently target production.
    const gateway = process.env.NEXT_PUBLIC_GATEWAY_URL;
    // Gateway's /connectors/chatgpt descriptor uses its own /mcp route for
    // custom clients; the separate MCP host may require Cloudflare Access.
    const configured = process.env.NEXT_PUBLIC_MCP_GATEWAY_URL || (gateway ? new URL("/mcp", gateway).toString() : undefined);
    if (!configured) return null;
    const endpoint = new URL(configured);
    if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) return null;
    if (gateway === "https://gateway.test.spineworkspace.com" && ["mcp.spineworkspace.com", "gateway.spineworkspace.com"].includes(endpoint.hostname)) return null;
    if (gateway === "https://gateway.spineworkspace.com" && ["mcp.test.spineworkspace.com", "gateway.test.spineworkspace.com"].includes(endpoint.hostname)) return null;
    if (endpoint.pathname === "/") endpoint.pathname = "/mcp";
    return endpoint.toString();
  } catch { return null; }
}

/** The host owns OAuth initiation and its credentials. This screen never manufactures a binding. */
export function ConnectHostDrawer({ open, onOpenChange, initialHost = "chatgpt" }: ConnectHostDrawerProps) {
  const [selectedId, setSelectedId] = useState<SupportedHostType>(initialHost);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const ecosystem = useConnectedEcosystem();
  const selected = HOSTS.find((host) => host.id === selectedId) ?? HOSTS[0];
  const endpoint = configuredHostMcpEndpoint();
  const estate = ecosystem.data?.estate;
  const observed = !ecosystem.loading && !ecosystem.error && Boolean(estate);
  const verified = observed && estate?.bindings.some((binding) => binding.status === "verified" &&
    binding.hosts.some((host) => selected.aliases.includes(host.toLowerCase())));

  const copy = async () => {
    if (!endpoint) return;
    setCopyError(false);
    try { await navigator.clipboard.writeText(endpoint); setCopied(true); }
    catch { setCopyError(true); }
  };
  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="right" className="flex w-full flex-col gap-6 overflow-y-auto p-6 sm:max-w-lg">
      <SheetHeader><SheetTitle>Connect a host</SheetTitle><SheetDescription>Bring your existing tools and context into SpineWorkspace.</SheetDescription></SheetHeader>
      <div className="grid grid-cols-2 gap-2" aria-label="Choose a host">
        {HOSTS.map((host) => <button key={host.id} type="button" aria-pressed={host.id === selected.id}
          onClick={() => { setSelectedId(host.id); setCopied(false); setCopyError(false); }}
          className={cn("flex items-center gap-2 rounded-lg border px-3 py-3 text-left text-sm font-medium transition-colors", host.id === selected.id ? "border-primary bg-primary/5 text-primary" : "hover:bg-muted")}>
          <HostLogo hostId={host.id} />
          {host.name}
        </button>)}
      </div>
      <div className="space-y-4 rounded-xl border p-4">
        <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">{selected.name}</h3><Badge variant="outline">{ecosystem.loading ? "Checking" : !observed ? "Unavailable" : verified ? "Binding verified" : "Not verified"}</Badge></div>
        <p className="text-sm text-muted-foreground">Add SpineWorkspace in your host’s MCP connection settings. Your host will open secure sign-in and consent.</p>
        <div className="space-y-2"><label htmlFor="spine-mcp-endpoint" className="text-xs font-medium">Server URL</label>
          <input id="spine-mcp-endpoint" readOnly value={endpoint ?? ""} className="w-full rounded-md border bg-muted/40 px-3 py-2 text-sm" />
          <Button className="w-full" onClick={() => void copy()} disabled={!endpoint}>{copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}{copied ? "Copied" : "Copy server URL"}</Button>
        </div>
        {selected.url && <Button variant="outline" asChild className="w-full"><a href={selected.url} target="_blank" rel="noopener noreferrer">Open {selected.name}<ExternalLink className="ml-2 h-4 w-4" /></a></Button>}
        {!endpoint && <p role="alert" className="text-sm text-destructive">The connection endpoint is unavailable.</p>}
        {copyError && <p role="alert" className="text-sm text-destructive">Could not copy the URL. Select and copy it above.</p>}
      </div>
      <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 p-3">
        <p role="status" className="text-sm text-muted-foreground">{ecosystem.loading ? "Checking connection…" : !observed ? "Connection status is unavailable." : verified ? "A verified binding is reported for this host." : "No verified binding is reported for this host."}</p>
        <Button variant="ghost" size="icon" onClick={() => ecosystem.refetch()} aria-label="Refresh connection status"><RefreshCw className="h-4 w-4" /></Button>
      </div>
      <Button variant="outline" className="mt-auto" onClick={() => onOpenChange(false)}>Done</Button>
    </SheetContent>
  </Sheet>;
}
