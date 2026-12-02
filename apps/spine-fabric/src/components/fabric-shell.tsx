import type { ReactNode } from "react";
import { AppShell, type ShellNavGroup } from "@spineworkspace/app-shell";

import { agenticHomeHref, platformHref, workbenchHref } from "@/lib/app-origins";
import { FABRIC_AREAS, FABRIC_MODULES, moduleHref, type FabricModule } from "@/lib/modules";

export function fabricNavigation(current: FabricModule): ShellNavGroup[] {
  return FABRIC_AREAS.map((area) => ({
    label: area,
    items: FABRIC_MODULES.filter((module) => module.area === area).map((module) => ({
      href: moduleHref(module),
      label: module.name,
      current: module.slug === current.slug,
    })),
  }));
}

/**
 * Spine Fabric inside the shared application shell. No session is wired yet (ADR-2026-12-02-02, founder
 * decision 3): the shell shows the signed-out state and nothing is read from the Gateway.
 */
export function FabricShell({ module, children }: { module: FabricModule; children: ReactNode }) {
  const crumbs = !module.slug
    ? [{ label: "Spine Fabric" }]
    : module.area === module.name
      ? [{ label: "Spine Fabric", href: "/" }, { label: module.name }]
      : [{ label: "Spine Fabric", href: "/" }, { label: module.area }, { label: module.name }];
  return (
    <AppShell
      application="spine-fabric"
      applicationHrefs={{
        "human-workbench": workbenchHref("/workspace"),
        "agentic-home": agenticHomeHref("/"),
        "spine-fabric": "/",
        "platform-console": platformHref("/"),
      }}
      context={null}
      navigation={fabricNavigation(module)}
      sidebarTone="light"
      signInHref={workbenchHref("/login")}
      breadcrumbs={crumbs}
    >
      {children}
    </AppShell>
  );
}

export function SignedOutNotice() {
  return (
    <p className="max-w-3xl rounded-md border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
      Sign in through One Auth to load your organization&apos;s context. Spine Fabric reads only through the Gateway
      and only what One Access grants you; nothing is shown without a verified session.
    </p>
  );
}
