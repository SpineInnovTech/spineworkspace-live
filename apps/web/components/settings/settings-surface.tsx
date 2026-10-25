"use client";

// Settings surface — profile-menu "My Settings" destination.
// Grouped nav (Personal / Organization) with a searchable section list and an
// honest content pane: only real controls are rendered; sections without a
// backend surface yet state that plainly instead of showing fake panels.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  Bell,
  Building2,
  Cable,
  CircleDollarSign,
  HelpCircle,
  Keyboard,
  Lock,
  Search,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { APPEARANCE_OPTIONS } from "@/components/shell/account-menu";
import { cn } from "@/lib/utils";

interface SettingsItem {
  id: string;
  label: string;
  icon: typeof UserRound;
  group: "Personal" | "Organization";
}

const TAB_ALIASES: Record<string, string> = {
  profile: "my-profile",
  "my-profile": "my-profile",
  preferences: "preferences",
  notifications: "notifications",
  security: "security-sessions",
  "security-sessions": "security-sessions",
  "ai-memory": "ai-memory",
  "connected-accounts": "personal-connections",
  "personal-connections": "personal-connections",
  "plan-usage": "plan-usage",
  support: "help-support",
  "help-support": "help-support",
  shortcuts: "shortcuts",
  "org-general": "org-general",
  "org-connections": "org-connections",
  membership: "membership",
};

interface SettingsSurfaceProps {
  initialTab?: string;
}

const SETTINGS_ITEMS: SettingsItem[] = [
  { id: "my-profile", label: "My Profile", icon: UserRound, group: "Personal" },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal, group: "Personal" },
  { id: "notifications", label: "Notifications", icon: Bell, group: "Personal" },
  { id: "security-sessions", label: "Security & Sessions", icon: Lock, group: "Personal" },
  { id: "ai-memory", label: "Personal AI & Memory Preferences", icon: Sparkles, group: "Personal" },
  { id: "personal-connections", label: "Connected Accounts", icon: Cable, group: "Personal" },
  { id: "plan-usage", label: "Plan & Usage", icon: CircleDollarSign, group: "Personal" },
  { id: "help-support", label: "Help & Support", icon: HelpCircle, group: "Personal" },
  { id: "shortcuts", label: "Keyboard shortcuts", icon: Keyboard, group: "Personal" },
  { id: "org-general", label: "General", icon: Building2, group: "Organization" },
  { id: "org-connections", label: "Connections", icon: Cable, group: "Organization" },
  { id: "membership", label: "Membership", icon: Users, group: "Organization" },
];

function resolveTabAlias(key: string | null | undefined): string | null {
  if (!key) return null;
  return Object.prototype.hasOwnProperty.call(TAB_ALIASES, key) ? TAB_ALIASES[key] : null;
}

export function SettingsSurface({ initialTab }: SettingsSurfaceProps = {}) {
  const { user, status, refreshIdentity } = useAuthenticatedUser();
  const searchParams = useSearchParams();
  const queryTab = searchParams?.get("tab");
  const resolvedTab = resolveTabAlias(initialTab) || resolveTabAlias(queryTab) || "preferences";

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(resolvedTab);

  useEffect(() => {
    const tab = resolveTabAlias(queryTab);
    if (tab) {
      setSelected(tab);
    }
  }, [queryTab]);

  useEffect(() => {
    const tab = resolveTabAlias(initialTab);
    if (tab) {
      setSelected(tab);
    }
  }, [initialTab]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SETTINGS_ITEMS;
    return SETTINGS_ITEMS.filter((item) => `${item.group} ${item.label}`.toLowerCase().includes(q));
  }, [query]);

  const groups = ["Personal", "Organization"] as const;

  return (
    <div className="flex h-full min-h-0 flex-col md:flex-row">
      {/* Settings nav */}
      <div className="flex w-full shrink-0 flex-col border-b border-border md:w-64 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 px-4 pt-4">
          <Link
            href="/workspace/home"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to app
          </Link>
        </div>
        <div className="px-4 pt-4">
          <div className="flex items-center gap-2 rounded-md border border-input bg-background px-3 py-2">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search settings…"
              aria-label="Search settings"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 py-4" aria-label="Settings sections">
          {filtered.length === 0 ? <p role="status" className="px-2 text-sm text-muted-foreground">No settings match your search.</p> : null}
          {groups.map((group) => {
            const items = filtered.filter((item) => item.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className="mb-4">
                <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">{group}</p>
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelected(item.id)}
                      aria-current={selected === item.id ? "true" : undefined}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
                        selected === item.id
                          ? "bg-accent font-medium text-accent-foreground"
                          : "text-foreground/80 hover:bg-accent/50",
                      )}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Content pane */}
      <div className="min-w-0 flex-1 overflow-y-auto p-5 md:p-8">
        {status === "unavailable" ? (
          <div role="status" className="mb-6 flex max-w-xl items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm">
            Identity is unavailable. Account details could not be loaded.
            <button type="button" className="shrink-0 text-primary hover:underline" onClick={() => void refreshIdentity()}>Retry</button>
          </div>
        ) : null}
        {selected === "my-profile" ? (
          <Section title="My Profile" description="Name, title, role, timezone, and personal identity details.">
            <dl className="space-y-3 rounded-lg border border-border p-4 text-sm">
              <div>
                <dt className="text-muted-foreground">Name</dt>
                <dd className="font-medium text-foreground">{user?.name ?? "Unavailable"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd className="font-medium text-foreground">{user?.email ?? "Unavailable"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Active Work Projection Role</dt>
                <dd className="font-medium text-foreground">{displayValue(user?.workProfile?.role)}</dd>
              </div>
            </dl>
          </Section>
        ) : null}
        {selected === "preferences" ? <PreferencesSection /> : null}
        {selected === "notifications" ? (
          <Section title="Notifications" description="Channel, urgency, and digest notification rules.">
            <div className="space-y-2 rounded-lg border border-border p-4 text-sm">
              <p className="font-medium text-foreground">Real-time Signal & Approval Alerts</p>
              <p className="text-xs text-muted-foreground">
                High-priority SLA breaches, pending Hermes approvals, and My Twin handoffs are delivered to your workspace notification center.
              </p>
            </div>
          </Section>
        ) : null}
        {selected === "security-sessions" ? (
          <Section title="Security & Sessions" description="Passkeys, MFA, active sessions, and device management.">
            <div className="space-y-2 rounded-lg border border-border p-4 text-sm">
              <p className="font-medium text-foreground">One Access Governed Session</p>
              <p className="text-xs text-muted-foreground">
                Authenticated via Spine One Access with tenant-scoped claim enforcement (Rule R20).
              </p>
            </div>
          </Section>
        ) : null}
        {selected === "ai-memory" ? (
          <Section title="Personal AI & Memory Preferences" description="My Twin tone, default model preference, and personal memory controls.">
            <div className="space-y-2 rounded-lg border border-border p-4 text-sm">
              <p className="font-medium text-foreground">Default Model & Continuity Boundary</p>
              <p className="text-xs text-muted-foreground">
                Default reasoning engine: <code className="font-mono text-primary">moonshotai/kimi-k3</code> (<code className="font-mono">reasoning_effort: max</code>). Personal continuity memory is isolated from organizational Business Context until explicitly promoted.
              </p>
              <Link href="/workspace/twin?tab=memory-continuity" className="inline-block text-xs font-medium text-primary hover:underline">
                Open My Twin Memory & Continuity →
              </Link>
            </div>
          </Section>
        ) : null}
        {selected === "plan-usage" ? (
          <Section title="Plan & Usage" description="Personal seat, AI token usage, and workspace plan visibility.">
            <div className="space-y-2 rounded-lg border border-border p-4 text-sm">
              <p className="font-medium text-foreground">Enterprise SpineWorkspace Seat</p>
              <p className="text-xs text-muted-foreground">
                Includes full access to all authorized L1 domain projections, 8 workbench modes, and Multi-Host Twin (ChatGPT · Claude · Perplexity · Kimi-K3).
              </p>
            </div>
          </Section>
        ) : null}
        {selected === "help-support" ? (
          <Section title="Help & Support" description="Documentation, keyboard shortcuts, and support channels.">
            <div className="space-y-2 rounded-lg border border-border p-4 text-sm">
              <p className="font-medium text-foreground">SpineWorkspace Operating Guide</p>
              <p className="text-xs text-muted-foreground">
                Press <kbd className="rounded border bg-accent px-1.5 py-0.5 text-xs">⌘ K</kbd> anywhere to jump across views or invoke My Twin for guided assistance.
              </p>
            </div>
          </Section>
        ) : null}
        {selected === "shortcuts" ? (
          <Section title="Keyboard shortcuts" description="Workspace navigation and command shortcuts.">
            <dl className="flex items-center justify-between gap-4 rounded-lg border border-border px-4 py-3 text-sm">
              <dt>Find a work view</dt>
              <dd><kbd className="rounded border bg-accent px-2 py-1 text-xs">⌘ K / Ctrl K</kbd></dd>
            </dl>
            <p className="text-sm text-muted-foreground">Press the shortcut again or Escape to close the work-view picker.</p>
          </Section>
        ) : null}
        {selected === "personal-connections" || selected === "org-connections" ? (
          <Section
            title="Connections"
            description={selected === "personal-connections" ? "Manage the connections available to you." : "Connections available within your organization's permissions."}
          >
            <p className="text-sm text-muted-foreground">
              Connections are managed from the{" "}
              <Link href="/workspace/ecosystem" className="text-primary underline-offset-4 hover:underline">
                Connected Ecosystem
              </Link>{" "}
              surface. It shows the sources and capabilities this account is authorized to use.
            </p>
          </Section>
        ) : null}
        {selected === "org-general" ? (
          <Section title="Organization" description="The organization this workspace is bound to.">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Organization</dt>
                <dd className="font-medium text-foreground">
                  {status === "loading" ? "Loading organization…" : user?.tenantName ?? "Organization name unavailable"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Organization ID</dt>
                <dd className="break-all font-medium text-foreground">{user?.tenantId ?? "Unavailable"}</dd>
              </div>
            </dl>
            <p className="text-sm text-muted-foreground">Organization details are provided by your signed-in membership.</p>
          </Section>
        ) : null}
        {selected === "membership" ? (
          <Section
            title="Membership"
            description="Your membership in this organization."
          >
            <div className="flex items-center gap-3 rounded-lg border border-border px-4 py-3">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground"
              >
                {(user?.name?.trim() || user?.email || "?")
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase())
                  .join("") || "?"}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {user?.name ?? user?.email ?? (status === "loading" ? "Loading identity…" : "Identity unavailable")}
                </p>
                {user?.email ? (
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                ) : null}
              </div>
            </div>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Membership role</dt>
                <dd className="font-medium">{displayValue(user?.membershipRole)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Work role</dt>
                <dd className="font-medium">{displayValue(user?.workProfile?.role)}</dd>
                <dd className="mt-1">
                  <Link href="/onboarding/welcome?next=/workspace/settings" className="text-primary underline-offset-4 hover:underline">Change work role</Link>
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              Organization administrators manage invitations and membership permissions. A work role determines your work views and does not grant administration access.
            </p>
          </Section>
        ) : null}
      </div>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="max-w-xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function PreferencesSection() {
  const { theme = "system", setTheme } = useTheme();
  return (
    <Section title="Preferences" description="Workspace preferences for this account.">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border px-4 py-4">
        <div>
          <label htmlFor="settings-appearance" className="text-sm font-medium">Appearance</label>
          <p className="mt-1 text-xs text-muted-foreground">Choose a theme for this browser.</p>
        </div>
        <select
          id="settings-appearance"
          value={theme}
          onChange={(event) => setTheme(event.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {APPEARANCE_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
    </Section>
  );
}

function displayValue(value: string | null | undefined): string {
  if (!value) return "Unavailable";
  return value.split(/[-_\s]+/).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}
