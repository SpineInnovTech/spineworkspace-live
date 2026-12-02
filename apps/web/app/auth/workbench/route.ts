import {
  workbenchDestination,
  workbenchHandoffPath,
} from "@/lib/auth/handoff-destinations";
import { handoffRedirect } from "@/lib/auth/handoff-route";

export const dynamic = "force-dynamic";

/** Resumes a Human Workbench page after onboarding when the person needs it. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const handoff = workbenchHandoffPath(`${url.pathname}${url.search}${url.hash}`);
  const destination = handoff
    ? workbenchDestination(
        handoff,
        process.env.HUMAN_WORKBENCH_URL,
        process.env.NODE_ENV === "production"
      )
    : null;
  return handoffRedirect(request, {
    handoff,
    destination,
    invalidError: "invalid_workbench_destination",
    unavailableError: "human_workbench_unavailable",
    onboarding: true,
  });
}
