import { NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { publicRequestOrigin } from "@/lib/public-request-origin";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { INVITATION_ENTRY } from "@/lib/auth/pending-invitation";

/**
 * One-time membership recovery entry. The signed-in person submits an approval signed offline;
 * the Gateway and Tenants verify it together with this person's own verified credential. The
 * answer lists invited memberships only: each one is then reviewed and accepted on the ordinary
 * invitation page. This route only requires a session and passes it on: the Gateway and the
 * Tenants service each verify the issuer credential and its verified email themselves.
 */
const headers = {
  "cache-control": "private, no-store",
  "referrer-policy": "no-referrer",
  vary: "Cookie, Authorization",
};
const reply = (value: unknown, status = 200) => NextResponse.json(value, { status, headers });
const PART = /^[A-Za-z0-9_-]{1,8192}$/;
const ERROR = /^[a-z_]{1,80}$/;

export async function POST(request: Request) {
  const origin = publicRequestOrigin(request.headers, request.url);
  if (
    !origin ||
    request.headers.get("origin") !== origin ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return reply({ error: "origin_rejected" }, 403);
  if (new URL(request.url).search) return reply({ error: "recovery_approval_invalid" }, 400);
  try {
    const bearer = bearerFromRequestHeaders(request.headers);
    if (!bearer) return reply({ error: "authentication_required" }, 401);
    const text = await request.text();
    if (text.length > 16 * 1024) return reply({ error: "request_too_large" }, 413);
    const body: unknown = JSON.parse(text);
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).join() !== "approval" ||
      typeof (body as { approval: unknown }).approval !== "string"
    )
      return reply({ error: "recovery_approval_invalid" }, 400);
    // The offline tool prints one line: <approval>.<signature>, both base64url.
    const parts = (body as { approval: string }).approval.trim().split(".");
    if (parts.length !== 2 || !parts.every((part) => PART.test(part)))
      return reply({ error: "recovery_approval_invalid" }, 400);
    const gateway = configuredGatewayOrigin();
    if (!gateway) return reply({ error: "recovery_service_unavailable" }, 503);
    const response = await (
      await resolveGatewayFetcher(undefined, { tenantSelection: false })
    )(`${gateway}/api/v1/recovery/memberships`, {
      method: "POST",
      headers: { authorization: bearer, "content-type": "application/json" },
      body: JSON.stringify({ approval: parts[0], signature: parts[1] }),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(12000),
    });
    const value: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const code =
        value && typeof value === "object" && "error" in value && typeof value.error === "string" && ERROR.test(value.error)
          ? value.error
          : "recovery_unavailable";
      return reply(
        { error: code === "unauthenticated" ? "authentication_required" : code },
        [400, 401, 403, 404, 409, 410, 413].includes(response.status) ? response.status : 503
      );
    }
    const invitations =
      value && typeof value === "object" && "ok" in value && value.ok === true && "invitations" in value && Array.isArray(value.invitations)
        ? value.invitations
        : null;
    if (!invitations) return reply({ error: "recovery_owner_invalid" }, 502);
    return reply({
      ok: true,
      operationId: "operationId" in (value as object) ? (value as { operationId: unknown }).operationId : null,
      replayed: (value as { replayed?: unknown }).replayed === true,
      invitations: invitations.flatMap((item: unknown) => {
        if (!item || typeof item !== "object") return [];
        const i = item as Record<string, unknown>;
        if (typeof i.tenantId !== "string" || typeof i.role !== "string" || typeof i.status !== "string") return [];
        return [
          {
            tenantId: i.tenantId,
            tenantName: typeof i.tenantName === "string" ? i.tenantName : null,
            role: i.role,
            status: i.status,
            // The token stays in the fragment: it never reaches a server log or a referrer.
            acceptPath:
              i.status === "invited" && typeof i.token === "string" && PART.test(i.token)
                ? `${INVITATION_ENTRY}#${new URLSearchParams({ invitation: i.token })}`
                : null,
          },
        ];
      }),
    });
  } catch (error) {
    return reply(
      { error: error instanceof SyntaxError ? "recovery_approval_invalid" : "recovery_unavailable" },
      error instanceof SyntaxError ? 400 : 503
    );
  }
}
