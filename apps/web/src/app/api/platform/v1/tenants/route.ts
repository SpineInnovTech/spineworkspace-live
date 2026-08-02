/**
 * GET /api/platform/v1/tenants — List tenant configurations
 * GET /api/platform/v1/tenants/:id — Get tenant config
 */

import { NextRequest, NextResponse } from "next/server";
import {
  listTenantConfigs,
  getTenantConfig,
} from "@integratewise/contracts/tenant-mcp-pool";

export async function GET(
  request: NextRequest,
  { params }: { params: { id?: string } }
) {
  try {
    if (params.id) {
      const config = getTenantConfig(params.id);
      if (!config) {
        return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
      }
      return NextResponse.json({ tenant: config });
    }

    const tenants = listTenantConfigs();
    return NextResponse.json({ tenants });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}
