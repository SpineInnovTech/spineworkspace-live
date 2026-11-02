"use client";

/**
 * Profile Workbench — User Profile, Claims, Continuity Memory & Preferences surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and user preference controls.
 *
 * ZERO-FIXTURE CANON:
 * User claims, preferences, and continuity memories hydrate from authorized session and Spine context;
 * no synthetic names or hardcoded claims.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const PROFILE_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Active Claims", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Continuity Memories", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Twin Alignment", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "Session Security", value: "—", subtext: "Awaiting projection" },
];

export function ProfileWorkbench() {
  return (
    <EditableDomainView
      domainId="personal"
      domainLabel="User Profile"
      viewId="profile"
      viewTitle="Profile & Preferences"
      viewDescription="Personal identity, One Access role claims, private continuity memory, and workspace configurations."
      kpis={PROFILE_KPIS}
      initialRecords={[]}
      columns={[
        { key: "id", label: "Setting / Item ID", align: "left" },
        { key: "title", label: "Preference / Claim", align: "left" },
        { key: "status", label: "Status", align: "left" },
        { key: "category", label: "Scope", align: "left" },
        { key: "owner", label: "User", align: "left" },
        { key: "date", label: "Updated", align: "left" },
      ]}
    />
  );
}

export default ProfileWorkbench;
