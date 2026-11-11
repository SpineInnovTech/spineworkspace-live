import type { ReactNode } from "react";
import { requirePlatformOwner } from "@/lib/server/viewer";

export default async function EstateReferenceLayout({ children }: { children: ReactNode }) {
  await requirePlatformOwner();
  return <section><aside role="note" className="border-b bg-amber-50 p-4 text-sm text-amber-950"><strong>Planning reference.</strong> These designs and example values are illustrative. They do not report live customers, revenue, integrations, or deployment readiness. <a className="underline" href="/control">Open verified platform controls</a></aside>{children}</section>;
}
