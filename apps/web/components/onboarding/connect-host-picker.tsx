"use client";

import { Bot, Check, Code2, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { HOST_LOGOS } from "@/lib/host-logos";
import { cn } from "@/lib/utils";

/**
 * Hosts are connected after the user has signed in to SpineWorkspace. A host is
 * never a sign-in method: it is where the user's allowed applications already
 * live, and Spine reads that grant once the host is linked.
 */
export type HostKind = "ai-host" | "dev-tool";

export interface ConnectableHost {
  id: string;
  name: string;
  kind: HostKind;
  logoKey: string;
  grantSource: string;
}

export const CONNECTABLE_HOSTS: readonly ConnectableHost[] = [
  { id: "chatgpt", name: "ChatGPT", kind: "ai-host", logoKey: "chatgpt", grantSource: "the connectors enabled in your ChatGPT workspace" },
  { id: "claude", name: "Claude", kind: "ai-host", logoKey: "claude", grantSource: "the integrations enabled in your Claude organization" },
  { id: "perplexity", name: "Perplexity", kind: "ai-host", logoKey: "perplexity", grantSource: "the connectors enabled in your Perplexity space" },
  { id: "cursor", name: "Cursor", kind: "dev-tool", logoKey: "cursor", grantSource: "the MCP servers allowed in your Cursor team" },
  { id: "vscode", name: "VS Code", kind: "dev-tool", logoKey: "vscode", grantSource: "the MCP servers allowed in your editor policy" },
  { id: "claude-code", name: "Claude Code", kind: "dev-tool", logoKey: "claude-code", grantSource: "the MCP servers allowed in your Claude Code settings" },
];

const GROUPS: { kind: HostKind; label: string; hint: string; icon: LucideIcon }[] = [
  { kind: "ai-host", label: "AI host", hint: "The assistant you already work in", icon: Bot },
  { kind: "dev-tool", label: "Developer tool", hint: "Your editor or coding agent", icon: Code2 },
];

interface ConnectHostPickerProps {
  value: string | null;
  onChange: (hostId: string) => void;
}

export function ConnectHostPicker({ value, onChange }: ConnectHostPickerProps) {
  const selected = CONNECTABLE_HOSTS.find((host) => host.id === value) ?? null;

  return (
    <section aria-labelledby="connect-host-heading" className="space-y-5">
      <div className="space-y-1.5">
        <h3 id="connect-host-heading" className="text-base font-semibold text-foreground">
          Connect the host you work in
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
          You are signed in. Now link one host, and the applications it already allows appear in
          your workspace. You can add more hosts later from Platform.
        </p>
      </div>

      <div className="space-y-4" role="radiogroup" aria-labelledby="connect-host-heading">
        {GROUPS.map((group) => {
          const GroupIcon = group.icon;
          return (
            <fieldset key={group.kind} className="space-y-2">
              <legend className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-medium text-foreground">
                <GroupIcon aria-hidden="true" className="size-4 text-primary" />
                {group.label}
                <span className="font-normal text-muted-foreground">{group.hint}</span>
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {CONNECTABLE_HOSTS.filter((host) => host.kind === group.kind).map((host) => {
                  const isSelected = host.id === value;
                  const logo = HOST_LOGOS[host.logoKey]?.src;
                  return (
                    <button
                      key={host.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onChange(host.id)}
                      className={cn(
                        "flex min-h-12 items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isSelected
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent"
                      )}
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                        {logo ? (
                          // eslint-disable-next-line @next/next/no-img-element -- remote brand SVG from the shared logo CDN
                          <img src={logo} alt="" className="size-4.5 object-contain" loading="lazy" />
                        ) : (
                          <GroupIcon aria-hidden="true" className="size-4 text-muted-foreground" />
                        )}
                      </span>
                      <span className="flex-1 font-medium">{host.name}</span>
                      {isSelected && <Check aria-hidden="true" className="size-4 text-primary" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      {selected && <AllowedApplicationsNotice host={selected} />}
    </section>
  );
}

function AllowedApplicationsNotice({ host }: { host: ConnectableHost }) {
  const steps = [
    `Add the SpineWorkspace endpoint in ${host.name} and approve it there.`,
    `SpineWorkspace reads ${host.grantSource}.`,
    "Only those applications appear in your workspace, under your role.",
  ];

  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 p-4" aria-live="polite">
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
          <ShieldCheck aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <p className="text-sm font-semibold text-foreground">Allowed applications come from {host.name}</p>
            <p className="text-sm text-muted-foreground">
              Your SpineWorkspace sign-in stays the same. {host.name} only decides which tools you can use.
            </p>
          </div>
          <ol className="space-y-1.5">
            {steps.map((text, index) => (
              <li key={text} className="flex items-start gap-2.5 text-sm text-foreground">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-primary/40 text-xs font-medium text-primary">
                  {index + 1}
                </span>
                {text}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
