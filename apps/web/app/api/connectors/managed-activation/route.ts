import { type NextRequest, NextResponse } from "next/server";
import { resolveManagedActivation } from "@/lib/platform/managed-activation";

/**
 * Managed activation never accepts a browser-supplied consent URL.
 * No provider consent path is configured in this product slice, so the
 * honest result is activation_required.
 */
export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  const provider = body && typeof body === "object" && "provider" in body && typeof body.provider === "string"
    ? body.provider
    : undefined;
  return NextResponse.json(resolveManagedActivation({ provider }));
}
