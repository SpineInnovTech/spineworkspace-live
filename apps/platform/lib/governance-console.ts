import type { GovernanceConsoleEvidence } from "@spineworkspace/contracts";
export type GovernanceConsoleRead = { state: "ready"; data: GovernanceConsoleEvidence } |
  { state: "denied" | "unbound" | "unavailable" };
