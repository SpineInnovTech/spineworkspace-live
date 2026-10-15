import type { Metadata } from "next";
import { HostEnvironmentsView } from "@/components/platform/host-environments-view";

export const metadata: Metadata = {
  title: "Host Environments | SpineWorkspace",
  description:
    "Host-Connected Environments (HCE) — governed AI hosts, discovered MCP tools, and cryptographic proof of execution.",
};

export default function HostEnvironmentsPage() {
  return <HostEnvironmentsView />;
}
