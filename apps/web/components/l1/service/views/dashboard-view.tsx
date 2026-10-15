"use client";

/**
 * Customer Service & Support — Dashboard View
 * Replicates the Blueprint Model for Customer Support & Service Work Section.
 */

import { DomainWorkShell } from "@/components/workbench/blueprint/shells/domain-work-shell";

export function ServiceDashboardView() {
  return <DomainWorkShell domain="service" />;
}

export default ServiceDashboardView;
