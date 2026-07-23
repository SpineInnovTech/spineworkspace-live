import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { spineStore } from "@/lib/spine/spine-store.server";

/**
 * POST /api/onboarding/provision
 *
 * The DEFAULT onboarding finalizer. Regardless of which surface triggered
 * onboarding (direct signup, marketplace intent, invite), completing
 * onboarding always:
 *
 *   1. Provisions the tenant in the Spine (spine_tenants) — the tenant's
 *      spine schema scope comes into existence here.
 *   2. Links the authenticated user as owner (profiles + workspace_members).
 *   3. Activates the default Spine app (iw-spine-network), which registers
 *      the account-based tool/connector connections (spine_connections,
 *      status=pending until credentials are granted via the credential
 *      provider — no secrets stored in IntegrateWise).
 *   4. Marks onboarding complete on the install + emits provenance events.
 *
 * Returns the tenant slug and the workbench URL to land on.
 */

const DEFAULT_APP_ID = "iw-spine-network";

/** Onboarding domain tokens → domain route ids (app/domains/<id>). */
const DOMAIN_TOKEN_TO_ROUTE: Record<string, string> = {
  PERSONAL: "personal",
  SALES: "salesops",
  MARKETING: "marketing",
  REVOPS: "revops",
  CUSTOMER_SUCCESS: "account-success",
  PRODUCT_ENGINEERING: "product-engineering",
  PROCUREMENT: "procurement",
  SERVICE: "service",
  FINANCE: "finance",
  IT: "it-admin",
  OPERATIONS: "bizops",
};

function domainRouteFor(token?: string | null): string {
  if (!token) return "personal";
  return DOMAIN_TOKEN_TO_ROUTE[token.toUpperCase()] ?? "personal";
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "workspace";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      workspaceName?: string;
      industry?: string;
      department?: string;
      domain?: string;
    };

    const workspaceName = body.workspaceName?.trim() || "My Workspace";
    const slug = slugify(workspaceName);

    // Resolve the authenticated user when a bearer token is present.
    let ownerId: string | undefined;
    let ownerEmail: string | undefined;
    let ownerName: string | undefined;

    const authHeader = request.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (url && key) {
        const supabase = createClient(url, key, { auth: { persistSession: false } });
        const { data } = await supabase.auth.getUser(authHeader.slice(7));
        if (data?.user) {
          ownerId = data.user.id;
          ownerEmail = data.user.email ?? undefined;
          ownerName =
            (data.user.user_metadata?.full_name as string | undefined) ??
            (data.user.user_metadata?.name as string | undefined);
        }
      }
    }

    // 1 + 2. Tenant + owner membership (idempotent)
    const tenant = await spineStore.provisionTenant({
      slug,
      name: workspaceName,
      industry: body.industry,
      department: body.department,
      ownerId,
      ownerEmail,
      ownerName,
    });

    // 3. Default app activation → account-based connector connections
    let connectionsCreated = 0;
    try {
      const activation = await spineStore.activateApp({
        tenantSlug: tenant.slug,
        appId: DEFAULT_APP_ID,
        actorId: ownerId,
      });
      connectionsCreated = activation.connectionsCreated;

      // 4. Onboarding is what we just finished — close the loop
      await spineStore.completeAppOnboarding({
        tenantSlug: tenant.slug,
        appId: DEFAULT_APP_ID,
        actorId: ownerId,
      });
    } catch (activationError) {
      // Activation failure must not strand the user — tenant exists, land them
      console.error("[onboarding/provision] Default app activation failed:", activationError);
    }

    const domainRoute = domainRouteFor(body.domain || body.department);
    return NextResponse.json({
      tenantId: tenant.tenantId,
      tenantSlug: tenant.slug,
      created: tenant.created,
      memberLinked: tenant.memberLinked,
      connectionsCreated,
      redirectUrl: `/domains/${domainRoute}`,
    });
  } catch (error) {
    console.error("[onboarding/provision] Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
