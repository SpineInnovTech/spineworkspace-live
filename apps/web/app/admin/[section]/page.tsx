"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type AdminSectionCopy = { title: string; description: string };

const ADMIN_COPY: Record<string, AdminSectionCopy> = {
  organizations: {
    title: "Organizations",
    description: "Organization records are not loaded from the admin API on this page.",
  },
  users: {
    title: "Users",
    description: "User records are not loaded from the admin API on this page.",
  },
  roles: {
    title: "Roles",
    description: "Role records are not loaded from the admin API on this page.",
  },
  permissions: {
    title: "Permissions",
    description: "Permission grants are not loaded from the admin API on this page.",
  },
  audit: {
    title: "Audit",
    description: "Audit events are not loaded from the admin API on this page.",
  },
  billing: {
    title: "Billing",
    description: "Billing records are not loaded from the admin API on this page.",
  },
  deployments: {
    title: "Deployments",
    description: "Deployment revisions are not loaded from the admin API on this page.",
  },
  "api-keys": {
    title: "API Keys",
    description: "API keys are not loaded from the admin API on this page.",
  },
  security: {
    title: "Security",
    description: "Security posture is not loaded from the admin API on this page.",
  },
  admin: {
    title: "Admin",
    description: "Root admin commands are not wired on this page.",
  },
  "plan-usage": {
    title: "Plan & Usage",
    description: "Plan and usage meters are not loaded from the admin API on this page.",
  },
};

import { usePlatformHealth } from "@/lib/platform/hooks";
import { resolveAdminSection } from "@/lib/admin/section-routes";
import { SectionLedger } from "@/components/shell/section-ledger";

export default function AdminDynamicPage() {
  const params = useParams();
  const { toast } = useToast();
  const sectionKey = resolveAdminSection(params?.section as string | undefined);
  const config = ADMIN_COPY[sectionKey] ?? ADMIN_COPY.organizations;
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const { isOnline: isGatewayOnline, isLoading: healthLoading } = usePlatformHealth();

  const filteredItems: Array<{ id: string; title: string; description: string }> = [];

  const freshness = healthLoading
    ? "Checking whether the gateway is reachable."
    : isGatewayOnline
      ? "Gateway is reachable. Admin records are not loaded on this page."
      : "Gateway is not reachable. No admin catalog was substituted.";

  return (
    <SectionLedger
      title={config.title}
      summary={config.description}
      freshness={freshness}
      query={searchQuery}
      onQuery={setSearchQuery}
      onRefresh={() => {
        toast({
          title: "Refreshed",
          description: "Rechecked whether the admin API is reachable.",
        });
      }}
      rows={filteredItems.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        status: "Catalog",
        meta: undefined,
      }))}
      notice={notice}
      onInspect={(row) => {
        setNotice(`${row.title} has no governed admin command on this page.`);
      }}
      empty={
        searchQuery
          ? `Nothing in ${config.title} matches that search.`
          : `${config.title} has no rows yet.`
      }
    />
  );
}
