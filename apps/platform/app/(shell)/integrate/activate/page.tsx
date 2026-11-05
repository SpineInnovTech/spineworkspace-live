import Link from "next/link";
import { ConsolePage } from "@/components/console/module-page";
import { ReadinessClient } from "@/components/overview/readiness-client";

export default function ActivationHubPage() {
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
        <ReadinessClient full />
      </div>
    </ConsolePage>
  );
}
