"use client";

import { Bot, Check, Code2, KeyRound, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { HOST_LOGOS } from "@/lib/host-logos";
import { cn } from "@/lib/utils";

/**
 * One Access origin — the single sign-in a user already trusts. SpineWorkspace
 * runs no OAuth apps of its own: the origin (AI host, dev tool or identity
 * provider) decides which applications are allowed, and Spine reads that grant.
 */
export type AccessOriginKind = "ai-host" | "dev-tool" | "identity-provider";

export interface AccessOrigin {
  id: string;
  name: string;
  kind: AccessOriginKind;
  logoKey?: string;
  grantSource: string;
}

const THESVG = "https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons";

const IDP_LOGOS: Record<string, string> = {
  okta: `${THESVG}/okta/default.svg`,
  "microsoft-entra": `${THESVG}/microsoft/default.svg`,
  "google-workspace": `${THESVG}/google/color.svg`,
};

export const ACCESS_ORIGINS: readonly AccessOrigin[] = [
  { id: "chatgpt", name: "ChatGPT", kind: "ai-host", logoKey: "chatgpt", grantSource: "the connectors enabled in your ChatGPT workspace" },
  { id: "claude", name: "Claude", kind: "ai-host", logoKey: "claude", grantSource: "the integrations enabled in your Claude organization" },
  { id: "perplexity", name: "Perplexity", kind: "ai-host", logoKey: "perplexity", grantSource: "the connectors enabled in your Perplexity space" },
  { id: "cursor", name: "Cursor", kind: "dev-tool", logoKey: "cursor", grantSource: "the MCP servers allowed in your Cursor team" },
  { id: "vscode", name: "VS Code", kind: "dev-tool", logoKey: "vscode", grantSource: "the MCP servers allowed in your editor policy" },
  { id: "claude-code", name: "Claude Code", kind: "dev-tool", logoKey: "claude-code", grantSource: "the MCP servers allowed in your Claude Code settings" },
  { id: "okta", name: "Okta", kind: "identity-provider", grantSource: "the applications your administrator assigned to you in Okta" },
  { id: "microsoft-entra", name: "Microsoft Entra ID", kind: "identity-provider", grantSource: "the enterprise applications assigned to you in Entra ID" },
  { id: "google-workspace", name: "Google Workspace", kind: "identity-provider", grantSource: "the apps your Google Workspace admin allows" },
];

const GROUPS: { kind: AccessOriginKind; label: string; hint: string; icon: LucideIcon }[] = [
  { kind: "ai-host", label: "AI host", hint: "Work from the assistant you already use", icon: Bot },
  { kind: "dev-tool", label: "Developer tool", hint: "Work from your editor or agent", icon: Code2 },
  { kind: "identity-provider", label: "Identity provider", hint: "Sign in with your company SSO", icon: KeyRound },
];

function originLogo(origin: AccessOrigin): string | undefined {
  if (origin.logoKey) return HOST_LOGOS[origin.logoKey]?.src;
  return IDP_LOGOS[origin.id];
}

interface OneAccessOriginProps {
  value: string | null;
  onChange: (originId: string) => void;
}

export function OneAccessOrigin({ value, onChange }: OneAccessOriginProps) {
  const selected = ACCESS_ORIGINS.find((origin) => origin.id === value) ?? null;

  return (
    <section aria-labelledby="one-access-heading" className="space-y-5">
      <div className="space-y-1.5">
        <h3 id="one-access-heading" className="text-base font-semibold text-foreground">
          Choose where you sign in
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
          One sign-in opens your whole account. The place you choose decides which applications
          SpineWorkspace may use, so you never connect each tool again.
        </p>
      </div>

      <div className="space-y-4" role="radiogroup" aria-labelledby="one-access-heading">
        {GROUPS.map((group) => {
          const GroupIcon = group.icon;
          return (
            <fieldset key={group.kind} className="space-y-2">
              <legend className="flex items-center gap-2 text-sm font-medium text-foreground">
                <GroupIcon aria-hidden="true" className="size-4 text-primary" />
                {group.label}
                <span className="font-normal text-muted-foreground">{group.hint}</span>
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {ACCESS_ORIGINS.filter((origin) => origin.kind === group.kind).map((origin) => {
                  const isSelected = origin.id === value;
                  const logo = originLogo(origin);
                  return (
                    <button
                      key={origin.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onChange(origin.id)}
                      className={cn(
                        "group flex min-h-12 items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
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
                          <KeyRound aria-hidden="true" className="size-4 text-muted-foreground" />
                        )}
                      </span>
                      <span className="flex-1 font-medium">{origin.name}</span>
                      {isSelected && <Check aria-hidden="true" className="size-4 text-primary" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      {selected && <AllowedApplicationsNotice origin={selected} />}
    </section>
  );
}

function AllowedApplicationsNotice({ origin }: { origin: AccessOrigin }) {
  const steps = [
    `Sign in with ${origin.name} once.`,
    `SpineWorkspace reads ${origin.grantSource}.`,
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
            <p className="text-sm font-semibold text-foreground">Allowed applications come from {origin.name}</p>
            <p className="text-sm text-muted-foreground">
              Nothing is listed until {origin.name} confirms it. You will review the result in Connect.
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
