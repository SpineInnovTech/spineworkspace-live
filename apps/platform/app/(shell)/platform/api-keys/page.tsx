import { redirect } from "next/navigation";

import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

/** API keys belong to Developers. This address stays as a redirect. */
export default async function ApiKeysPage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  redirect("/developers/keys");
}
