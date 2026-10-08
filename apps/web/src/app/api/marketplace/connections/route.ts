import { NextResponse } from "next/server";
import { spineStore } from "@/lib/spine/spine-store.server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get("tenant")?.trim() || "";
    if (!tenantSlug) {
      return NextResponse.json({ error: "No tenant context", code: "TENANT_REQUIRED" }, { status: 403 });
    }
    const connections = await spineStore.listConnections(tenantSlug);
    return NextResponse.json({ connections });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load connections" },
      { status: 500 }
    );
  }
}
