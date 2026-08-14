import { NextRequest, NextResponse } from "next/server";
import {
  getUnknownWorkspaceSubdomain,
  resolveProjectionFromHost,
} from "./lib/projection-registry/hosts";

export async function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";

  const unknownSubdomain = getUnknownWorkspaceSubdomain(host);
  if (unknownSubdomain) {
    const response = NextResponse.rewrite(new URL("/404-workspace", request.url));
    response.status = 404;
    return response;
  }

  const projectionId = resolveProjectionFromHost(host);
  if (!projectionId) {
    return NextResponse.next();
  }

  const subdomain = host.split(":")[0].split(".")[0];
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-projection-id", projectionId);
  requestHeaders.set("x-department", projectionId);
  requestHeaders.set("x-department-subdomain", subdomain);

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/|favicon.ico).*)"],
};
