/** Save a work role within the caller's verified, active membership. */
import { verifiedOnboardingProgress } from "@/lib/onboarding/verified-progress";
import { NextRequest, NextResponse } from "next/server";
import {
  accountSuccessResponsibility,
  estateProjectionIdForLabel,
  workProfileHomePath,
  workRoleOption,
  resolveSolutionEntry,
  resolveOperationalProjection,
  defaultViewForProjection,
} from "@spineworkspace/workbench-config";
import { signupDataLoadPlan } from "@spineworkspace/types";
import { bearerFromRequestHeaders } from "@/lib/session";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import {
  ONBOARDING_COOKIE,
  encodeOnboardingState,
  onboardingCookieOptions,
} from "@/lib/onboarding/server-state";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
export async function GET(request: NextRequest) {
  let identity = await readWorkspaceIdentity(request.headers);
  if (!identity.user)
    return json(
      { error: identity.status === 401 ? "authentication_required" : "workspace_unavailable" },
      identity.status
    );
  let user = identity.user;
  if (!user.tenantId && !user.needsTenantSelection) {
    const bearer = bearerFromRequestHeaders(request.headers);
    const origin = configuredGatewayOrigin();
    if (bearer && origin) {
      const provisioned = await (
        await resolveGatewayFetcher()
      )(`${origin}/api/v1/onboarding/workspace`, {
        method: "POST",
        headers: { authorization: bearer, "content-type": "application/json" },
        body: "{}",
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      }).catch(() => null);
      if (provisioned?.ok) {
        identity = await readWorkspaceIdentity(request.headers);
        if (identity.user) user = identity.user;
      }
    }
  }
  if (!user.tenantId || user.needsTenantSelection)
    return json(
      { error: user.needsTenantSelection ? "tenant_selection_required" : "membership_required" },
      409
    );

  let operatingProfile = null;
  const bearer = bearerFromRequestHeaders(request.headers);
  const origin = configuredGatewayOrigin();
  if (bearer && origin && request.nextUrl.searchParams.get("mode") !== "entry") {
    try {
      const profileRes = await (
        await resolveGatewayFetcher()
      )(`${origin}/api/v1/spine/organization/profile`, {
        headers: { authorization: bearer },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (profileRes.ok) {
        const profileData = (await profileRes.json().catch(() => null)) as {
          profile?: unknown;
        } | null;
        operatingProfile = profileData?.profile ?? null;
      }
    } catch {
      // Non-blocking: fallback to null
    }
  }

  return json({
    workProfile: user.workProfile,
    availableWorkRoles: user.availableWorkRoles,
    tenantName: user.tenantName,
    membershipRole: user.membershipRole ?? "member",
    operatingProfile,
  });
}
export async function POST(request: NextRequest) {
  const isLocalQa =
    process.env.NODE_ENV !== "production" &&
    (request.headers.get("x-workbench-qa") === "true" ||
      Boolean(request.headers.get("cookie")?.includes("iw_qa=true")) ||
      process.env.PLAYWRIGHT === "true");
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer && !isLocalQa) return json({ error: "authentication_required" }, 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "work_role_invalid" }, 400);
  }
  const allowedKeys = [
    "role",
    "industry",
    "organization",
    "operatingProfile",
    "entryDomain",
    "entry_domain",
    "domain",
    "responsibility",
  ];
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).some((key) => !allowedKeys.includes(key))
  )
    return json({ error: "work_role_fields_invalid" }, 400);
  const rawEntryDomain =
    (body as { entryDomain?: unknown; entry_domain?: unknown; domain?: unknown }).entryDomain ??
    (body as { entry_domain?: unknown }).entry_domain ??
    (body as { domain?: unknown }).domain;
  if (rawEntryDomain !== undefined) {
    if (typeof rawEntryDomain !== "string" || !rawEntryDomain.trim()) {
      return json({ error: "entry_domain_invalid" }, 400);
    }
    const normalizedCandidate =
      rawEntryDomain.trim().toLowerCase() === "human-resources" ? "humanresources" : rawEntryDomain;
    const entry = resolveSolutionEntry(normalizedCandidate);
    if (!entry) {
      return json({ error: "entry_domain_invalid" }, 400);
    }
  }
  const option = workRoleOption((body as { role?: unknown }).role);
  if (!option) return json({ error: "work_role_invalid" }, 400);
  const requestedResponsibility = (body as { responsibility?: unknown }).responsibility;
  const responsibility = accountSuccessResponsibility(requestedResponsibility);
  if (requestedResponsibility !== undefined && (!responsibility || responsibility.workRole !== option.role)) {
    return json({ error: "work_role_invalid" }, 400);
  }
  const entryProjection =
    typeof rawEntryDomain === "string"
      ? resolveSolutionEntry(
          rawEntryDomain.trim().toLowerCase() === "human-resources"
            ? "humanresources"
            : rawEntryDomain
        )?.operationalProjection
      : option.projectionId;
  if (entryProjection !== option.projectionId)
    return json({ error: "work_role_domain_mismatch" }, 403);

  const origin = configuredGatewayOrigin();
  if (!origin) {
    if (!isLocalQa) return json({ error: "workspace_unavailable" }, 503);
    const typedBody = body as { industry?: unknown; organization?: unknown };
    const normalizedRaw =
      typeof rawEntryDomain === "string" && rawEntryDomain.trim()
        ? rawEntryDomain.trim().toLowerCase() === "human-resources"
          ? "humanresources"
          : rawEntryDomain.trim().toLowerCase()
        : option.projectionId;
    const canonicalDomain =
      resolveOperationalProjection(normalizedRaw) ||
      estateProjectionIdForLabel(normalizedRaw) ||
      normalizedRaw;
    const defaultView = defaultViewForProjection(canonicalDomain);
    const nextDestination =
      canonicalDomain === "personal"
        ? "/workspace/personal/notes"
        : `/workspace/work/${canonicalDomain}/${defaultView}`;
    const workProfile = {
      role: option.role,
      projectionId: canonicalDomain,
      ...(responsibility ? { responsibility: responsibility.id } : {}),
      industry:
        typeof typedBody.industry === "string" && typedBody.industry.trim()
          ? typedBody.industry.trim()
          : "saas",
      organization:
        typeof typedBody.organization === "string" && typedBody.organization.trim()
          ? typedBody.organization.trim()
          : "Acme Cloud",
    };
    const response = json(
      { tenantId: "tenant-acme", workProfile, next: nextDestination, dataLoad: signupDataLoadPlan(new Date().toISOString()) },
      200
    );
    const onboardingCookieValue = await encodeOnboardingState(
      verifiedOnboardingProgress({ userId: "qa-user-001", tenantId: "tenant-acme", workProfile })
    );
    response.cookies.set(ONBOARDING_COOKIE, onboardingCookieValue, onboardingCookieOptions());
    response.cookies.set("spine_entry_domain", canonicalDomain, { path: "/", sameSite: "lax" });
    return response;
  }
  try {
    const context = body as {
      industry?: unknown;
      organization?: unknown;
      operatingProfile?: unknown;
    };
    // Verify organization preferences before saving the personal profile used
    // for resume. A failed preference save must leave initial setup retryable.
    if (context.operatingProfile) {
      const initial = await readWorkspaceIdentity(request.headers);
      const user = initial.user;
      if (!user) return json({ error: "membership_unavailable" }, initial.status);
      if (!user.tenantId || user.needsTenantSelection)
        return json({ error: "tenant_selection_required" }, 409);
      if (!user.availableWorkRoles.includes(option.role))
        return json({ error: "work_role_denied" }, 403);
      const isOwnerOrAdmin =
        user.membershipRole === "owner" ||
        user.membershipRole === "admin" ||
        user.membershipRole === "founder" ||
        user.roles.some((r) =>
          ["owner", "admin", "founder", "role-founder", "role-platform-admin"].includes(r)
        );

      if (isOwnerOrAdmin && context.operatingProfile) {
        const rawProfile = context.operatingProfile;
        const profilePayload =
          typeof rawProfile === "string"
            ? { primary_category: rawProfile }
            : typeof rawProfile === "object" && rawProfile !== null
              ? {
                  primary_category:
                    (rawProfile as { primary_category?: string; offeringCategory?: string })
                      .primary_category ||
                    (rawProfile as { offeringCategory?: string }).offeringCategory ||
                    "product",
                  active_categories: (rawProfile as { active_categories?: string[] })
                    .active_categories,
                  delivery_model:
                    (rawProfile as { delivery_model?: string; deliveryModel?: string })
                      .delivery_model || (rawProfile as { deliveryModel?: string }).deliveryModel,
                  commercial_model: (rawProfile as { commercial_model?: string }).commercial_model,
                  offering_label: (rawProfile as { offering_label?: string }).offering_label,
                  industry:
                    (rawProfile as { industry?: string }).industry ||
                    (typeof context.industry === "string" ? context.industry : undefined),
                }
              : { primary_category: "product" };

        const operatingFetcher = await resolveGatewayFetcher();
        const profileWrite = await operatingFetcher(`${origin}/api/v1/spine/organization/profile`, {
          method: "POST",
          headers: { authorization: bearer, "content-type": "application/json" },
          body: JSON.stringify(profilePayload),
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        }).catch(() => null);
        if (!profileWrite?.ok)
          return json(
            { error: "organization_profile_not_saved", workProfile: user.workProfile },
            503
          );
        const profileRead = await operatingFetcher(`${origin}/api/v1/spine/organization/profile`, {
          headers: { authorization: bearer },
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        }).catch(() => null);
        const saved = profileRead?.ok
          ? ((await profileRead.json().catch(() => null)) as {
              profile?: { primary_category?: unknown };
            } | null)
          : null;
        if (saved?.profile?.primary_category !== profilePayload.primary_category)
          return json(
            { error: "organization_profile_not_saved", workProfile: user.workProfile },
            503
          );
      }
    }

    const workProfilePayload = {
      role: (body as { role: unknown }).role,
      industry: context.industry,
      organization: context.organization,
      ...(responsibility ? { responsibility: responsibility.id } : {}),
    };
    const updateRes = await (
      await resolveGatewayFetcher()
    )(`${origin}/api/v1/auth/update`, {
      method: "PATCH",
      headers: { authorization: bearer, "content-type": "application/json" },
      body: JSON.stringify({ work_profile: workProfilePayload }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!updateRes.ok) {
      const error = (await updateRes.json().catch(() => null)) as { error?: string } | null;
      return json({ error: error?.error || "work_profile_not_saved" }, updateRes.status);
    }
    const confirmed = await readWorkspaceIdentity(request.headers);
    const user = confirmed.user;
    if (
      !user?.tenantId ||
      user.needsTenantSelection ||
      user.workProfile?.role !== option.role ||
      !user.accessibleDomains.includes(option.projectionId) ||
      (typeof context.industry === "string" &&
        user.workProfile.industry !== context.industry.trim()) ||
      (typeof context.organization === "string" &&
        user.workProfile.organization !== context.organization.trim())
    )
      return json(
        { error: "work_profile_not_saved" },
        confirmed.status === 401 || confirmed.status === 403 ? confirmed.status : 503
      );

    let nextDestination = workProfileHomePath(user.workProfile);
    if (typeof rawEntryDomain === "string" && rawEntryDomain.trim()) {
      const canonical =
        resolveOperationalProjection(rawEntryDomain) ||
        estateProjectionIdForLabel(rawEntryDomain.trim().toLowerCase()) ||
        rawEntryDomain.trim().toLowerCase();
      const defaultView = defaultViewForProjection(canonical);
      nextDestination =
        canonical === "personal"
          ? "/workspace/personal/notes"
          : `/workspace/work/${canonical}/${defaultView}`;
    }

    const openedAt = new Date().toISOString();
    // Admission is a schedule. A missing connection must not block the workspace.
    const admit = await resolveGatewayFetcher();
    await Promise.resolve(
      admit(`${origin}/api/v1/workspace/initial-data`, {
        method: "POST",
        headers: { authorization: bearer, "content-type": "application/json" },
        body: "{}",
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      })
    ).catch(() => null);
    const response = json({
      tenantId: user.tenantId,
      workProfile: user.workProfile,
      next: nextDestination,
      dataLoad: signupDataLoadPlan(openedAt),
    });
    const onboardingCookieValue = await encodeOnboardingState(verifiedOnboardingProgress(user));
    response.cookies.set(ONBOARDING_COOKIE, onboardingCookieValue, onboardingCookieOptions());
    return response;
  } catch {
    return json({ error: "workspace_unavailable" }, 503);
  }
}
