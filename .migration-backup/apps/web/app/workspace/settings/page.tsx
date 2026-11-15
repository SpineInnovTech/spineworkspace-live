import type { Metadata } from "next";
import { SettingsSurface } from "@/components/settings/settings-surface";

export const metadata: Metadata = {
  title: "Settings — SpineWorkspace",
};

export default function WorkspaceSettingsPage() {
  return <SettingsSurface />;
}
