import type { Metadata } from "next";
import { SpineNetworkView } from "@/components/platform/spine-network-view";

export const metadata: Metadata = {
  title: "Spine Network | SpineWorkspace",
  description:
    "Multi-path execution architecture, parallel AI work coordination, and cross-host continuity across the Spine Network.",
};

export default function SpineNetworkPage() {
  return <SpineNetworkView />;
}
