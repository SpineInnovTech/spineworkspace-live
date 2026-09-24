import type { Metadata } from "next";
import { ConnectedEcosystemView } from "@/components/views/connected-ecosystem-view";

export const metadata: Metadata = {
  title: "Connected Ecosystem | SpineWorkspace",
  description: "One provider account, multiple host routes. Credentials stay where they are.",
};

export default function EcosystemPage() {
  return <ConnectedEcosystemView />;
}
