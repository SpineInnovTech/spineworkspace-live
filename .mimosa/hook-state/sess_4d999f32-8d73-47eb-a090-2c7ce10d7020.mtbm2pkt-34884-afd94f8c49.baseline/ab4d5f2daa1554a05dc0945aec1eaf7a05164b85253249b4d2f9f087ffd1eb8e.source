import { NextResponse } from "next/server";
import { spineStore } from "@/lib/spine/spine-store.server";

const DEFAULT_TENANT = "iw-customer-zero";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get("tenant") || DEFAULT_TENANT;
    const connections = await spineStore.listConnections(tenantSlug);
    return NextResponse.json({ connections });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load connections" },
      { status: 500 }
    );
  }
}
