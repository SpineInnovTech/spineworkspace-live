import type { Metadata } from "next";
import { AdminCommandCenter } from "@/components/admin/admin-command-center";

export const metadata: Metadata = {
  title: "Platform Admin — Command Center | SpineWorkspace Platform",
  description:
    "Platform-operator console: 13 workbenches, team, connectors, pipelines, billing, and growth — with team communication built in.",
};

export default function PlatformAdminPage() {
  return <AdminCommandCenter />;
}
