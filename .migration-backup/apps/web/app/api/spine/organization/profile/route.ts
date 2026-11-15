import { NextResponse } from "next/server";

import {
  authorizationFromRequestHeaders,
  fetchOrganizationProfile,
  saveOrganizationProfile,
} from "@/lib/spine/fetch-organization-profile";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authorization = authorizationFromRequestHeaders(request.headers);
  const result = await fetchOrganizationProfile({ authorization });
  if (result.status === "denied") {
    return NextResponse.json({ error: "profile_not_authorized" }, { status: result.httpStatus });
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "profile_unavailable" }, { status: 503 });
  }
  return NextResponse.json(result.body, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const authorization = authorizationFromRequestHeaders(request.headers);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const primary = (body as { primary_category?: string }).primary_category;
  if (primary !== "product" && primary !== "services") {
    return NextResponse.json({ error: "primary_category_required" }, { status: 400 });
  }
  const parsed = body as {
    primary_category: "product" | "services";
    active_categories?: ("product" | "services")[];
    industry?: string;
    offering_label?: string;
    change_reason?: string;
  };
  const result = await saveOrganizationProfile({
    authorization,
    ...parsed,
  });
  if (result.status === "denied") {
    return NextResponse.json({ error: "profile_not_authorized" }, { status: result.httpStatus });
  }
  if (result.status !== "ok") {
    return NextResponse.json(
      { error: "profile_save_failed" },
      { status: result.httpStatus ?? 503 }
    );
  }
  return NextResponse.json(result.body, { status: 201 });
}
