import { redirect } from "next/navigation";

import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

/** Membership is owned by Admin. The board surface does not invent a member list. */
export default async function MembersPage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  redirect("/admin/members");
}
