import { type NextRequest, NextResponse } from "next/server";

/**
 * Retired: SpineWorkspace does not run its own OAuth apps for source tools.
 *
 * Tool connections are either host-delegated (the AI host the user already
 * connected — ChatGPT first — reads and writes with its own connectors) or
 * managed (a governed ConnectionBinding whose credential stays with the
 * managed provider). The web app holds no provider client secrets or tokens
 * (FI-02 / INV-38-7). This route previously started a Spine-owned OAuth flow
 * whose callback discarded the token; it now refuses explicitly.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params;
  return NextResponse.json(
    {
      error: "own_connections_retired",
      provider,
      detail:
        "SpineWorkspace does not create its own tool connections. Connect the tool in your AI host (for example ChatGPT) and link the host to SpineWorkspace, or use a managed connection.",
    },
    { status: 410 }
  );
}
