"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Monitor, RefreshCw } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useConnectedEcosystem } from "@/lib/platform/connected-ecosystem-client";
import {
  HOST_CONNECTION_STAGES,
  SUPPORTED_HOSTS,
  deriveHostConnectionStage,
  getSupportedHost,
  isHostStageVerified,
  type SupportedHost,
} from "@/lib/hosts/host-registry";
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

// Unknown products get a neutral host icon, never a guessed brand URL or a broken image.
export function HostLogo({ host, className }: { host: SupportedHost; className?: string }) {
  const [failed, setFailed] = useState(false);
  return host.logo && !failed
    ? <img src={host.logo} alt="" width={20} height={20} onError={() => setFailed(true)} className={cn("h-5 w-5 shrink-0 object-contain brightness-0 dark:invert", className)} />
    : <Monitor aria-hidden="true" className={cn("h-5 w-5 shrink-0 text-muted-foreground", className)} />;
}

export function configuredHostMcpEndpoint(): string | null {
  try {
    // The public agent surface is configured separately from the API Gateway.
    // Next.js inlines this value at build time; missing config stays unavailable.
    const configured = process.env.NEXT_PUBLIC_MCP_GATEWAY_URL;
    if (!configured) return null;
    const endpoint = new URL(configured);
    if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) return null;
    if (["gateway.spineworkspace.com", "gateway.test.spineworkspace.com"].includes(endpoint.hostname)) return null;
    if (endpoint.pathname === "/") endpoint.pathname = "/mcp";
    const gateway = process.env.NEXT_PUBLIC_GATEWAY_URL ? new URL(process.env.NEXT_PUBLIC_GATEWAY_URL).origin : null;
    const publicMcpOrigin = gateway === "https://gateway.spineworkspace.com" ? "https://mcp.spineworkspace.com"
      : gateway === "https://gateway.test.spineworkspace.com" ? "https://mcp.test.spineworkspace.com" : null;
    if (publicMcpOrigin && (endpoint.origin !== publicMcpOrigin || endpoint.pathname !== "/mcp")) return null;
    return endpoint.toString();
  } catch { return null; }
}

/**
 * The host owns OAuth initiation and its credentials. This screen never
 * manufactures a binding: stages past "Setup required" come only from
 * gateway-reported evidence.
 */
export function ConnectHostDrawer({ open, onOpenChange, initialHost = "chatgpt" }: ConnectHostDrawerProps) {
  const [selectedId, setSelectedId] = useState<SupportedHostType>(initialHost);
  const [setupStartedFor, setSetupStartedFor] = useState<SupportedHostType | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const ecosystem = useConnectedEcosystem();
  const selected = getSupportedHost(selectedId);
  const endpoint = configuredHostMcpEndpoint();
  const estate = ecosystem.data?.estate;
  const observed = !ecosystem.loading && !ecosystem.error && Boolean(estate);
  const stage = deriveHostConnectionStage({
    estate: observed ? estate : undefined,
    host: selected,
    setupStarted: setupStartedFor === selected.id,
  });
  const verified = observed && isHostStageVerified(stage);
  const stageIndex = HOST_CONNECTION_STAGES.findIndex((item) => item.id === stage);

  const copy = async () => {
    if (!endpoint) return;
    setCopyError(false);
    setSetupStartedFor(selected.id);
    try { await navigator.clipboard.writeText(endpoint); setCopied(true); }
    catch { setCopyError(true); }
  };

  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="right" className="flex w-full flex-col gap-6 overflow-y-auto p-6 sm:max-w-lg">
      <SheetHeader>
        <SheetTitle>Connect {selected.name}</SheetTitle>
        <SheetDescription>You are already signed in. Linking a host lets it use SpineWorkspace with your permissions.</SheetDescription>
      </SheetHeader>

      <div className="grid grid-cols-2 gap-2" aria-label="Choose a host">
        {SUPPORTED_HOSTS.map((host) => <button key={host.id} type="button" aria-pressed={host.id === selected.id}
          onClick={() => { setSelectedId(host.id); setCopied(false); setCopyError(false); }}
          className={cn("flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", host.id === selected.id ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-muted")}>
          <HostLogo host={host} />
          {host.name}
        </button>)}
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-border p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold text-foreground">{selected.name}</h3>
          <Badge variant={verified ? "default" : "outline"}>{ecosystem.loading ? "Checking" : !observed ? "Unavailable" : verified ? "Binding verified" : "Not verified"}</Badge>
        </div>

        <ol aria-label="Connection progress" className="flex flex-col gap-1.5">
          {HOST_CONNECTION_STAGES.map((item, index) => {
            const done = observed && index < stageIndex;
            const current = index === stageIndex;
            return <li key={item.id} aria-current={current ? "step" : undefined} className="flex items-center gap-2.5 text-sm">
              <span aria-hidden="true" className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium",
                done ? "border-primary bg-primary text-primary-foreground" : current ? "border-primary text-primary" : "border-border text-muted-foreground")}>
                {done ? <Check className="size-3" /> : index + 1}
              </span>
              <span className={cn(current ? "font-medium text-foreground" : done ? "text-foreground" : "text-muted-foreground")}>{item.label}</span>
            </li>;
          })}
        </ol>

        <p className="text-sm leading-relaxed text-muted-foreground">{selected.setupHint}</p>
        <div className="flex flex-col gap-2">
          <label htmlFor="spine-mcp-endpoint" className="text-xs font-medium text-foreground">Server URL</label>
          <input id="spine-mcp-endpoint" readOnly value={endpoint ?? ""} className="w-full rounded-md border border-input bg-muted/40 px-3 py-2 font-mono text-sm text-foreground" />
          <Button className="w-full" onClick={() => void copy()} disabled={!endpoint}>{copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}{copied ? "Copied" : "Copy server URL"}</Button>
        </div>
        {selected.url && <Button variant="outline" asChild className="w-full"><a href={selected.url} target="_blank" rel="noopener noreferrer" onClick={() => setSetupStartedFor(selected.id)}>Open {selected.name}<ExternalLink className="ml-2 h-4 w-4" /></a></Button>}
        {!endpoint && <p role="alert" className="text-sm text-destructive">The connection endpoint is unavailable.</p>}
        {copyError && <p role="alert" className="text-sm text-destructive">Could not copy the URL. Select and copy it above.</p>}
        <p className="text-xs leading-relaxed text-muted-foreground">Only capabilities you authorize in {selected.name}, and that your role allows, become available. Other apps connected to {selected.name} are not shared.</p>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 p-3">
        <p role="status" className="text-sm text-muted-foreground">{ecosystem.loading ? "Checking connection…" : !observed ? "Connection status is unavailable." : verified ? "A verified binding is reported for this host." : "No verified binding is reported for this host."}</p>
        <Button variant="ghost" size="icon" onClick={() => ecosystem.refetch()} aria-label="Refresh connection status"><RefreshCw className="h-4 w-4" /></Button>
      </div>
      <Button variant="outline" className="mt-auto" onClick={() => onOpenChange(false)}>Done</Button>
    </SheetContent>
  </Sheet>;
}
