import { NextResponse } from "next/server";
import {
  createPendingInvitation,
  invitationCookieOptions,
  PENDING_INVITATION_COOKIE,
} from "@/lib/auth/pending-invitation";
import { publicRequestOrigin } from "@/lib/public-request-origin";
const headers = { "cache-control": "private, no-store", "referrer-policy": "no-referrer" };
export async function POST(request: Request) {
  const origin = publicRequestOrigin(request.headers, request.url);
  if (
    !origin ||
    request.headers.get("origin") !== origin ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return NextResponse.json({ error: "origin_rejected" }, { status: 403, headers });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const reader = request.body?.getReader();
  try {
    if (!reader) throw new SyntaxError();
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new SyntaxError()), 2000);
    });
    const read = async () => {
      const chunks: Uint8Array[] = [];
      let length = 0;
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        length += part.value.byteLength;
        if (length > 4096) throw new SyntaxError();
        chunks.push(part.value);
      }
      const bytes = new Uint8Array(length);
      let offset = 0;
      for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.length;
      }
      return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown;
    };
    const body = await Promise.race([read(), timeout]);
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      !("token" in body) ||
      typeof body.token !== "string" ||
      ("next" in body && typeof body.next !== "string") ||
      Object.keys(body).some((key) => !["token", "next"].includes(key))
    )
      throw new SyntaxError();
    const value = await createPendingInvitation(
      body.token,
      "next" in body ? String(body.next) : null
    );
    const response = NextResponse.json({ ok: true }, { headers });
    response.cookies.set(PENDING_INVITATION_COOKIE, value, invitationCookieOptions());
    return response;
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof SyntaxError ? "invalid_invitation" : "invitation_entry_unavailable",
      },
      { status: error instanceof SyntaxError ? 400 : 503, headers }
    );
  } finally {
    if (timer) clearTimeout(timer);
    if (reader) {
      void reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  }
}
