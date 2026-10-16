"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ADMIN_VIEWS } from "@/components/iw/views/admin";
import { resolveAdminSection } from "@/lib/admin/section-routes";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ArrowLeft, ShieldCheck } from "lucide-react";

const SECTION_TO_VIEW_KEY: Record<string, keyof typeof ADMIN_VIEWS> = {
  organizations: "organizations",
  workspaces: "admin",
  users: "users",
  roles: "roles",
  permissions: "permissions",
  policies: "permissions",
  audit: "audit",
  billing: "billing",
  deployments: "deployments",
  "api-keys": "api-keys",
  security: "security",
  settings: "admin",
  admin: "admin",
  "plan-usage": "paywall",
  paywall: "paywall",
};

const ADMIN_NAV_LINKS: Array<{ slug: string; label: string }> = [
  { slug: "organizations", label: "Organizations" },
  { slug: "workspaces", label: "Workspaces" },
  { slug: "users", label: "Users & Teams" },
  { slug: "roles", label: "Roles & Permissions" },
  { slug: "security", label: "Identity & Security" },
  { slug: "policies", label: "Policies & Compliance" },
  { slug: "audit", label: "Audit" },
  { slug: "billing", label: "Billing & Licensing" },
  { slug: "api-keys", label: "API Access" },
  { slug: "deployments", label: "Deployments" },
  { slug: "settings", label: "Settings" },
];

export default function AdminDynamicPage() {
  const params = useParams();
  const sectionKey = resolveAdminSection(params?.section as string | undefined);
  const viewKey = SECTION_TO_VIEW_KEY[sectionKey] ?? "organizations";
  const ActiveAdminView = ADMIN_VIEWS[viewKey] ?? ADMIN_VIEWS.organizations;

  return (
    <div className="min-h-screen bg-background flex flex-col" data-testid={`admin-section-${sectionKey}`}>
      <header className="border-b border-border bg-card px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <Link
              href="/workspace"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              Back to Workspace
            </Link>
            <span className="text-border">|</span>
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-[#1961c8]" />
              <span className="text-sm font-semibold text-foreground">
                Spine Administration
              </span>
              <Badge variant="outline" className="text-[10px]">
                One Access Governed
              </Badge>
            </div>
          </div>
          <Link
            href="/workspace/admin"
            className="text-xs font-medium text-[#1961c8] hover:underline"
          >
            Open In-Workspace Admin Hub →
          </Link>
        </div>

        <nav
          aria-label="Administration sections"
          className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none"
        >
          {ADMIN_NAV_LINKS.map((item) => {
            const isActive = sectionKey === item.slug;
            return (
              <Link
                key={item.slug}
                href={`/admin/${item.slug}`}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors",
                  isActive
                    ? "bg-[#1961c8] text-white shadow-sm"
                    : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        <ActiveAdminView />
      </main>
    </div>
  );
}
