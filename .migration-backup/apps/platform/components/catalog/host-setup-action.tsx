"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Copy } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@spineworkspace/design-system/primitives";
import { trackEvent } from "@/lib/analytics";
import { getHostSetup } from "@/lib/catalog/host-setup";

export function HostSetupAction({ id, title, endpoint }: { id: string; title: string; endpoint: string | null }) {
  const [message, setMessage] = useState("");
  const guide = endpoint ? getHostSetup(id, endpoint) : null;
  const snippet = guide?.snippet;

  async function copy(text: string, label: string, artifact: "mcp_url" | "configuration") {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(`${label} copied.`);
      trackEvent("host_setup_copied", {
        host_id: id,
        artifact,
        surface: "platform_console",
      });
    } catch {
      setMessage("Clipboard unavailable. Select the text above to copy it manually.");
    }
  }

  if (!guide || !endpoint) {
    return <p className="mt-auto text-xs text-muted-foreground">{!endpoint ? "MCP endpoint unavailable in this environment" : "No direct Spine setup documented"}</p>;
  }

  return (
    <Dialog
      onOpenChange={(open) => {
        setMessage("");
        if (open) {
          trackEvent("host_setup_opened", {
            host_id: id,
            surface: "platform_console",
          });
        }
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" aria-label={`Set up ${title}`} className="mt-auto w-full justify-between">
          Set up host <ArrowRight className="size-3.5" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Set up {title}</DialogTitle>
          <DialogDescription>{guide.location}. Add Spine once and authorize it in the host, not in this catalog.</DialogDescription>
        </DialogHeader>
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          {guide.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <div className="min-w-0 space-y-2 rounded-md border border-border bg-muted/40 p-3">
          <p className="text-xs font-semibold text-muted-foreground">Streamable HTTP endpoint</p>
          <code className="block break-all text-xs">{endpoint}</code>
          <Button type="button" size="sm" variant="outline" onClick={() => void copy(endpoint, "MCP URL", "mcp_url")}><Copy className="size-4" aria-hidden="true" />Copy MCP URL</Button>
        </div>
        {snippet ? (
          <div className="min-w-0 space-y-2">
            <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs" aria-label="Host configuration"><code>{snippet}</code></pre>
            <Button type="button" size="sm" variant="outline" onClick={() => void copy(snippet, "Configuration", "configuration")}><Copy className="size-4" aria-hidden="true" />Copy configuration</Button>
          </div>
        ) : null}
        <p role="status" className="text-xs text-muted-foreground">{message}</p>
        <div className="flex flex-wrap items-center gap-3">
          {guide.installUrl ? <Button asChild size="sm"><a href={guide.installUrl} target="_blank" rel="noopener noreferrer">Add to Cursor</a></Button> : null}
          <Link href="/integrate/hosts#tenant-host-inventory" className="text-sm text-link hover:underline">View workspace inventory</Link>
        </div>
        <p className="text-xs text-muted-foreground">Copying or opening setup does not connect the host. Authorize in the host and check its available tools; inventory alone does not verify access.</p>
      </DialogContent>
    </Dialog>
  );
}
