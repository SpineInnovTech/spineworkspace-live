import type { ContinuityLink } from "../types";

export const seedContinuityLinks: ContinuityLink[] = [
  {
    id: "bridge_1",
    sourceSystem: "Salesforce",
    targetSystem: "Zendesk",
    entityLabel: "Globex Corp",
    lastSyncedAt: "2026-07-12T07:50:00Z",
    driftDetected: true,
    bridgedFields: 18,
  },
  {
    id: "bridge_2",
    sourceSystem: "HubSpot",
    targetSystem: "Slack",
    entityLabel: "Initech",
    lastSyncedAt: "2026-07-12T06:30:00Z",
    driftDetected: false,
    bridgedFields: 11,
  },
  {
    id: "bridge_3",
    sourceSystem: "Salesforce",
    targetSystem: "GitHub",
    entityLabel: "Umbrella Corp",
    lastSyncedAt: "2026-07-12T05:55:00Z",
    driftDetected: false,
    bridgedFields: 9,
  },
  {
    id: "bridge_4",
    sourceSystem: "Zendesk",
    targetSystem: "Notion",
    entityLabel: "Stark Industries",
    lastSyncedAt: "2026-07-11T22:10:00Z",
    driftDetected: true,
    bridgedFields: 6,
  },
];
