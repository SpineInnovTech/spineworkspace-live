import { redirect } from "next/navigation";

/**
 * Activation completion is a run state, not a page. A run reports `ready` only
 * after verification reads the persisted record back, so this route forwards to
 * the run surface instead of rendering a standalone success screen.
 */
export default function CompletePage() {
  redirect("/activation");
}
