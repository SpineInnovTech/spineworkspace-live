import { redirect } from "next/navigation";
import { webAppOrigin } from "../lib/web-app-origin";

/** Legacy identity views hand off to current authenticated owner evidence. */
export function ConsoleEntry({ path }: { path: "/audit" | "/integrate" | "/integrate/hosts" | "/account" | "/account#host-consent" }) {
  const origin = webAppOrigin();
  if (origin) redirect(`${origin}/auth/platform?${new URLSearchParams({ target: "resume", path })}`);
  return <main className="mx-auto max-w-xl p-8"><h1 className="text-xl font-semibold">Account console unavailable</h1><p className="mt-4">The sign-in entry has not been configured. Ask your administrator to restore it so you can review your current account and access.</p></main>;
}
