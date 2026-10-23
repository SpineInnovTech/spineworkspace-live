import type { Metadata } from "next";
import { SettingsSurface } from "@/components/settings/settings-surface";

export const metadata: Metadata = {
  title: "Profile & Preferences – SpineWorkspace",
  description: "Identity, preferences, settings, and personal configuration.",
};

export default function ProfilePage() {
  return <><nav aria-label="Profile sections" className="flex gap-4 border-b p-4"><a href="/profile/sessions">Sessions</a><a href="/profile/security">Security</a><a href="/profile/activity">Activity</a></nav><SettingsSurface /></>;
}
