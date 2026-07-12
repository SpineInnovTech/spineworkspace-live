import type { Workspace, WorkspaceProfile } from "../types";

export const seedWorkspace: Workspace = {
  id: "ws_acme",
  name: "Acme Inc.",
  slug: "acme",
  plan: "growth",
  region: "us-east",
  createdAt: "2026-07-01T09:00:00Z",
  activationStatus: "not_started",
};

export const seedProfile: WorkspaceProfile = {
  fullName: "Alex Smith",
  workEmail: "alex.smith@acme.com",
  jobTitle: "Customer Success Manager",
  timezone: "(GMT+05:30) Asia/Kolkata",
  primaryRole: "customer_success",
  goal: "Keep every account's health visible without hopping between tools.",
};
