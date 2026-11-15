import type { ReactNode } from "react";
import { Banner, Button } from "@spineworkspace/design-system/primitives";
import { requirePlatformOwner } from "@/lib/server/viewer";

export default async function EstateReferenceLayout({ children }: { children: ReactNode }) {
  await requirePlatformOwner();
  return (
    <section>
      <div className="border-b border-border p-4">
        <Banner variant="warning" title="Planning reference.">
          These designs and example values are illustrative. They do not report live customers, revenue, integrations, or deployment readiness.{" "}
          <Button asChild variant="link" className="h-auto px-0">
            <a href="/control">Open verified platform controls</a>
          </Button>
        </Banner>
      </div>
      {children}
    </section>
  );
}
