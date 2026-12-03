import { ControlPlaneOverview } from "@/components/control-plane/control-plane-overview";
import { readControlPlane } from "@/lib/control-plane/estate";

export const metadata = {
  title: "Control plane overview — SpineWorkspace Platform",
};

/**
 * Control plane overview — the wired console front page.
 *
 * Internal-control read: it describes the estate behind every workspace, so it admits platform administrators and
 * operators only. The read model is a pure function over committed inventories, so this page cannot report a runtime
 * fact it has not observed; anything unmeasured names the contract that would fill it.
 */
/**
 * Auth wiring is deliberately deferred (docs/operations/screen-verification-plan.md): the screen renders for every
 * request so it can be verified without a session. The `admin | operator` gate that belongs here is tracked in the
 * verification registry and added in the auth phase, not now.
 */
export default async function ControlPlanePage() {
  return <ControlPlaneOverview read={readControlPlane()} environment="production" />;
}
