import type { Metadata } from "next";
import { AdminCommandCenter } from "@/components/admin/admin-command-center";

export const metadata: Metadata = {
  title: "Admin — Command Center | SpineWorkspace",
  description:
    "Full-fledged admin to manage everything: 13 workbenches, team, connectors, pipelines, billing, and growth — with team communication built in.",
};

export default function AdminPage() {
  return <AdminCommandCenter />;
}
