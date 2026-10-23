import { NextResponse } from "next/server";
/** Compatibility tombstone: identity is issued only by the verified auth authority. */
export const dynamic = "force-dynamic";
function retired() {
 return NextResponse.json({ error: "identity_endpoint_retired", login: "/login", signup: "/signup" }, { status: 410, headers: { "Cache-Control": "no-store" } });
}
export { retired as GET, retired as POST };
