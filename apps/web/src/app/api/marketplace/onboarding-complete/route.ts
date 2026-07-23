import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { spineStore } from "@/lib/spine/spine-store.server";

/**
 * POST /api/marketplace/onboarding-complete
 *
 * Called when a marketplace-triggered onboarding flow finishes.
 * - Marks the app install as active + onboarding_completed
 * - Records provenance in spine_events
 * - Returns the user's workspace domain for redirect to workbench
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      appId?: string;
      domain?: string;
      department?: string;
    };

    if (!body.appId) {
      return NextResponse.json({ error: "appId is required" }, { status: 400 });
    }

    // Extract user from Supabase auth header (Descope session token)
    const headersList = await headers();
    const authHeader = headersList.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.slice(7);
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "Supabase not configured" },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    // Verify token and get user
    const { data: sessionData, error: sessionError } = await supabase.auth.getUser(token);
    if (sessionError || !sessionData?.user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const user = sessionData.user;
    const tenantId = user.user_metadata?.tenant_id || user.id;

    // Get user's tenant slug for spine store
    const { data: tenantData } = await supabase
      .from("spine_tenants")
      .select("slug")
      .eq("id", tenantId)
      .single();

    const tenantSlug = tenantData?.slug || "iw-customer-zero";

    // Complete the app onboarding in Spine
    const result = await spineStore.completeAppOnboarding({
      tenantSlug,
      appId: body.appId,
      actorId: user.id,
    });

    // Return completion info + workspace domain for redirect
    return NextResponse.json({
      ...result,
      domain: body.domain || "PERSONAL",
      department: body.department,
      redirectUrl: `/workbench/${body.domain || "PERSONAL"}`,
    });
  } catch (error) {
    console.error("[onboarding-complete] Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
