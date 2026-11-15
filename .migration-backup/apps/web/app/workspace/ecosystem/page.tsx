import type { Metadata } from "next";
import { ConnectedEcosystemView } from "@/components/views/connected-ecosystem-view";

export const metadata: Metadata = {
  title: "Connected Ecosystem | SpineWorkspace",
  description: "Link a host or use a managed connection. Credentials stay with their owners.",
};

export default function EcosystemPage() {
  return <ConnectedEcosystemView />;
}
