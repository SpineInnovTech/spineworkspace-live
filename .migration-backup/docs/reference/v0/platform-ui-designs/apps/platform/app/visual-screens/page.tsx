import type { Metadata } from "next";
import { GreenfieldPlatformVisualScreens } from "@/components/greenfield-platform/visual-screens";

export const metadata: Metadata = {
  title: "Platform UI Visual Screens · SpineWorkspace",
  description:
    "Greenfield visual screens for the SpineWorkspace Platform Board, Platform Console, Twin Workbench, One Auth, Configuration Fabric, Work, Memory, Governance, and Developer Portal.",
};

export default function VisualScreensPage() {
  return <GreenfieldPlatformVisualScreens />;
}
