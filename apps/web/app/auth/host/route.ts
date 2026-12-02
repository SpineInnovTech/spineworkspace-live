import {
  hostAuthorizeDestination,
  hostHandoffPath,
} from "@/lib/auth/handoff-destinations";
import { handoffRedirect } from "@/lib/auth/handoff-route";

export const dynamic = "force-dynamic";

/** Resumes a pending AI host OAuth authorization after onboarding when needed. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const handoff = hostHandoffPath(`${url.pathname}${url.search}${url.hash}`);
  const destination = handoff
    ? hostAuthorizeDestination(
        handoff,
        process.env.MCP_OAUTH_ISSUER_URL,
        process.env.NODE_ENV === "production"
      )
    : null;
  return handoffRedirect(request, {
    handoff,
    destination,
    invalidError: "invalid_host_handoff",
    unavailableError: "host_connection_unavailable",
    onboarding: true,
  });
}
