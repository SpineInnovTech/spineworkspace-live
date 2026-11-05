import Link from "next/link";
import { Banner } from "@spineworkspace/design-system";
import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

/**
 * Approvals — Queue archetype. No authoritative approval source exists yet.
 * `spine.promotion_queue` is promotion state, not an approval queue, and is
 * deliberately not rendered here as one.
 */
export default function ApprovalsPage() {
  return (
    <ConsolePage route="/govern/approvals" description="Proposals come from the Twin; each card shows the full authority chain.">
      <ModuleUnbound
        route="/govern/approvals"
        extra={
          <Banner variant="warning" title="Not the promotion queue">
            Promotion candidates are visible as state under{" "}
            <Link href="/context/continuity#promotion" className="underline">
              Memory &amp; Continuity
            </Link>
            . Rendering them here as approvals would misstate what they are.
          </Banner>
        }
      />
    </ConsolePage>
  );
}
