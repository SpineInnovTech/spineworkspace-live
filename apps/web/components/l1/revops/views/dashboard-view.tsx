"use client";

/**
 * Revenue Operations — Dashboard View
 * Replicates the Blueprint Model for Revenue Operations Work Section.
 */

import { DomainWorkShell } from "@/components/workbench/blueprint/shells/domain-work-shell";

export function RevopsDashboardView() {
  return <DomainWorkShell domain="revops" />;
}

export default RevopsDashboardView;
