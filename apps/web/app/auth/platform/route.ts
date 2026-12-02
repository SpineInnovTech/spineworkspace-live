import { platformConsoleDestination, platformHandoffPath } from "@/lib/auth/platform-handoff";
import { handoffRedirect } from "@/lib/auth/handoff-route";

export const dynamic = "force-dynamic";

/** Authentication stays on Web; Console independently verifies the shared session. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const handoff = platformHandoffPath(`${url.pathname}${url.search}${url.hash}`);
  const destination = handoff
    ? platformConsoleDestination(
        handoff,
        process.env.PLATFORM_CONSOLE_URL,
        process.env.NODE_ENV === "production"
      )
    : null;
  return handoffRedirect(request, {
    handoff,
    destination,
    invalidError: "invalid_platform_destination",
    unavailableError: "platform_console_unavailable",
    onboarding: false,
  });
}
