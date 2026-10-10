"use client";

// Settings surface — profile-menu "My Settings" destination.
// Grouped nav (Personal / Organization) with a searchable section list and an
// honest content pane: only real controls are rendered; sections without a
// backend surface yet state that plainly instead of showing fake panels.

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Cable,
  Keyboard,
  Monitor,
  Moon,
  Search,
  Sun,
  UserRound,
  Users,
} from "lucide-react";
import { useDepartment } from "@/components/providers/department-provider";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { cn } from "@/lib/utils";

type ThemeChoice = "light" | "dark" | "system";

function applyTheme(choice: ThemeChoice) {
  const root = document.documentElement;
  const dark =
    choice === "dark" ||
    (choice === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("dark", dark);
  try {
    localStorage.setItem("iw-theme", choice);
  } catch {
    /* storage unavailable */
  }
}

interface SettingsItem {
  id: string;
  label: string;
  icon: typeof UserRound;
  group: "Personal" | "Organization";
}

const SETTINGS_ITEMS: SettingsItem[] = [
  { id: "preferences", label: "Preferences", icon: Sun, group: "Personal" },
  { id: "shortcuts", label: "Keyboard shortcuts", icon: Keyboard, group: "Personal" },
  { id: "personal-connections", label: "Connections", icon: Cable, group: "Personal" },
  { id: "org-general", label: "General", icon: Building2, group: "Organization" },
  { id: "org-connections", label: "Connections", icon: Cable, group: "Organization" },
  { id: "membership", label: "Membership", icon: Users, group: "Organization" },
];

export function SettingsSurface() {
  const { user } = useAuthenticatedUser();
  const { department, profile } = useDepartment();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("preferences");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SETTINGS_ITEMS;
    return SETTINGS_ITEMS.filter((item) => item.label.toLowerCase().includes(q));
  }, [query]);

  const groups = ["Personal", "Organization"] as const;

  return (
    <div className="flex h-full min-h-0">
      {/* Settings nav */}
      <div className="flex w-64 shrink-0 flex-col border-r border-border">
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
      <div className="min-w-0 flex-1 overflow-y-auto p-8">
        {selected === "preferences" ? <PreferencesSection /> : null}
        {selected === "shortcuts" ? (
          <Section title="Keyboard shortcuts" description="Workspace navigation and command shortcuts.">
            <EmptyPanel note="No custom keyboard shortcuts are configured yet." />
          </Section>
        ) : null}
        {selected === "personal-connections" || selected === "org-connections" ? (
          <Section
            title="Connections"
            description="Tools and hosts connected to this workspace."
          >
            <p className="text-sm text-muted-foreground">
              Connections are managed from the{" "}
              <Link href="/workspace/ecosystem" className="text-primary underline-offset-4 hover:underline">
                Connected Ecosystem
              </Link>{" "}
              surface — host-managed bindings only, never stored credentials.
            </p>
          </Section>
        ) : null}
        {selected === "org-general" ? (
          <Section title="Organization" description="The organization this workspace is bound to.">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Organization</dt>
                <dd className="font-medium text-foreground">
                  {department?.name ?? (profile?.projectionId ? `${profile.projectionId} projection` : "Personal workspace")}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Projection</dt>
                <dd className="font-medium text-foreground">{profile?.projectionId ?? "—"}</dd>
              </div>
            </dl>
          </Section>
        ) : null}
        {selected === "membership" ? (
          <Section
            title="Membership"
            description="Members of this tenant. Membership changes go through the organization approval policy."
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
                  {user?.name ?? user?.email ?? "Signed-in user"}
                </p>
                {user?.email ? (
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                ) : null}
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Inviting members or changing roles requires an organization administrator approval —
              the members directory is resolved by the tenants service.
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
  const [theme, setTheme] = useState<ThemeChoice>(() => {
    if (typeof window === "undefined") return "system";
    try {
      return (localStorage.getItem("iw-theme") as ThemeChoice | null) ?? "system";
    } catch {
      return "system";
    }
  });

  const choices: Array<{ id: ThemeChoice; label: string; icon: typeof Sun }> = [
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "system", label: "System", icon: Monitor },
  ];

  return (
    <Section title="Preferences" description="How the workbench looks on this device.">
      <div>
        <p className="mb-2 text-sm font-medium text-foreground">Appearance</p>
        <div className="inline-flex rounded-lg border border-border p-1">
          {choices.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTheme(id);
                applyTheme(id);
              }}
              aria-pressed={theme === id}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors",
                theme === id ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>
    </Section>
  );
}

function EmptyPanel({ note }: { note: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
      {note}
    </div>
  );
}
