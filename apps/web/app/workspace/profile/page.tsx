import type { Metadata } from "next";
import { SettingsSurface } from "@/components/settings/settings-surface";

export const metadata: Metadata = {
  title: "Profile & Preferences – SpineWorkspace",
  description: "Identity, preferences, settings, and personal configuration.",
};

export default function ProfilePage() {
  return <SettingsSurface initialTab="my-profile" />;
}
