import { StatusPill as DesignSystemStatusPill, type StatusTone } from "@spineworkspace/design-system";

export type ConsoleStatus = "Healthy" | "Active" | "Degraded" | "Pending" | "Paused" | "Revoked";

const tones: Record<ConsoleStatus, StatusTone> = {
  Healthy: "success",
  Active: "info",
  Degraded: "warning",
  Pending: "warning",
  Paused: "neutral",
  Revoked: "danger",
};

export function StatusPill({ status }: { status: ConsoleStatus }) {
  return <DesignSystemStatusPill tone={tones[status]}>{status}</DesignSystemStatusPill>;
}
