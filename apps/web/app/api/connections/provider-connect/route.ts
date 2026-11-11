import { NextResponse } from "next/server";

/** Retired process-local credential intake. Never reads or forwards submitted credentials. */
function retired() {
  return NextResponse.json(
    { error: "provider_credential_intake_retired", message: "Manage approved providers in the Platform Console.", manageProviders: "/auth/platform?target=resume&path=%2Fintelligence%2Fmodels" },
    { status: 410, headers: { "cache-control": "private, no-store", "referrer-policy": "no-referrer" } }
  );
}
export const GET = retired;
export const POST = retired;
