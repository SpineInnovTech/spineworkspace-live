import type { ReactNode } from "react";
import { Banner } from "@spineworkspace/design-system";
import { requirePlatformOwner } from "@/lib/server/viewer";

export default async function EstateReferenceLayout({ children }: { children: ReactNode }) {
  await requirePlatformOwner();
  return (
    <section>
      <div className="border-b border-border p-4">
        <Banner variant="warning" title="Planning reference.">
          These designs and example values are illustrative. They do not report live customers, revenue, integrations, or deployment readiness.{" "}
          <a className="underline" href="/control">Open verified platform controls</a>
        </Banner>
      </div>
      {children}
    </section>
  );
}
