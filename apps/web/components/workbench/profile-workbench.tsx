"use client";

/**
 * Profile Workbench — User Profile, Claims, Continuity Memory & Preferences surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and user preference controls.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI, OperationalRecord } from "@/components/l1/shared/editable-domain-view";

const PROFILE_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Active Claims", value: "8 claims", subtext: "Platform Owner", trend: "up", trendValue: "Verified", highlight: true },
  { id: "kpi-2", label: "Continuity Memories", value: "142 items", subtext: "Private boundary", trend: "up", trendValue: "+12" },
  { id: "kpi-3", label: "Twin Alignment", value: "High", subtext: "Personal context active", trend: "up", trendValue: "98%" },
  { id: "kpi-4", label: "Session Security", value: "MFA Active", subtext: "Hardware token", trend: "neutral", trendValue: "Secure" },
];

const PROFILE_RECORDS: OperationalRecord[] = [
  {
    id: "PRF-101",
    title: "Personal Context Boundary Isolation & Memory Sync Preferences",
    status: "Needs your review",
    owner: "Nirmal",
    date: "2026-10-31",
    category: "Privacy & Continuity",
    priority: "high",
    summary: "Ensuring private personal notes and thoughts remain strictly isolated from shared business context.",
  },
  {
    id: "PRF-102",
    title: "One Access Identity Profile & Notification Matrix",
    status: "In progress",
    owner: "Nirmal",
    date: "2026-11-04",
    category: "Preferences",
    priority: "medium",
    summary: "Configuring high-priority Slack/Email dispatch channels for critical OODA approval requests.",
  },
  {
    id: "PRF-103",
    title: "Personal API Keys & CLI Developer Token Refresh",
    status: "Approved",
    owner: "Nirmal",
    date: "2026-11-12",
    category: "Developer Access",
    priority: "high",
    summary: "Scoped tokens for local chunk sidecar test orchestration and repository branch verification.",
  },
  {
    id: "PRF-104",
    title: "Work Session Theme & UI Bakery Layout Preferences",
    status: "Executed",
    owner: "Nirmal",
    date: "2026-10-08",
    category: "Workspace UI",
    priority: "low",
    summary: "Marketing design tokens, high contrast segmented KPI pill bar, and compact sidebar pinned.",
  },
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
      initialRecords={PROFILE_RECORDS}
      heroRecord={PROFILE_RECORDS[0]}
    />
  );
}

export default ProfileWorkbench;
