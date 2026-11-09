import Link from "next/link";
import { ConsolePage } from "@/components/console/module-page";
import { ReadinessClient } from "@/components/overview/readiness-client";
import { getViewer } from "@/lib/server/viewer";

export default async function ActivationHubPage() {
  const viewer = await getViewer();
  if (!viewer) return null;
  return (
    <ConsolePage
      route="/integrate/activate"
      actions={
        <Link
          href="/onboarding"
          className="inline-flex h-8 items-center rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-accent"
        >
          First-run onboarding
        </Link>
      }
    >
      <div className="max-w-3xl">
        <ReadinessClient scope={viewer} full />
      </div>
    </ConsolePage>
  );
}
