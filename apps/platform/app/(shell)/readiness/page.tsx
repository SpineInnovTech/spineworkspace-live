import { ConsolePage } from "@/components/console/module-page";
import { ReadinessClient } from "@/components/overview/readiness-client";

export default function ReadinessPage() {
  return (
    <ConsolePage route="/readiness">
      <div className="max-w-3xl">
        <ReadinessClient full />
      </div>
    </ConsolePage>
  );
}
