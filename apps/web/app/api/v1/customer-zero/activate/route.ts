/**
 * POST /api/v1/customer-zero/activate
 *
 * Runs the Customer Zero activation for the authenticated workspace owner:
 *   workspace + one EcosystemConnection → enable Salesforce + Slack → hydrate Spine.
 *
 * Identity comes from the Descope session (the workspace owner). The session's
 * JWT is reused as the ecosystem identity token — the "one connection" every
 * integration rides on.
 *
 * NOTE: this wires the flow with the demo dependencies (stub Nango + in-memory
 * Spine sink) so it is runnable without external services. Swap in a real Nango
 * client and the real Spine ingestion sink to go live.
 */

import { NextResponse } from "next/server"
import { session } from "@descope/nextjs-sdk/server"
import { runActivation } from "@/lib/customer-zero/activation"
import { createDemoActivationDeps } from "@/lib/customer-zero/demo-deps"

export const dynamic = "force-dynamic"

export async function POST(): Promise<NextResponse> {
  try {
    const authInfo = await session()
    const ownerId = authInfo?.token.sub
    if (!ownerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const deps = createDemoActivationDeps()
    const result = await runActivation(
      {
        ownerId,
        identityToken: authInfo.jwt,
        authProvider: "oauth2",
      },
      deps,
    )

    return NextResponse.json({
      ok: true,
      workspace: result.workspace,
      ecosystemConnectionId: result.ecosystemConnectionId,
      integrations: result.integrations,
      hydration: result.hydration,
      totalIngested: result.totalIngested,
      spineCountsByType: deps.sink.countByType(),
      durationMs: result.durationMs,
    })
  } catch (error) {
    console.error("[customer-zero/activate] Error:", error)
    const message = error instanceof Error ? error.message : "Activation failed"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
