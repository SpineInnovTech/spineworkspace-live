import { NextResponse, type NextRequest } from "next/server";
import {
  companyRedirectFor,
  isApexProductPath,
  retiredRouteRedirect,
  solutionEntryRedirect,
} from "./lib/product-paths";
import { AUTH_ORIGIN, SPINE_WORKSPACE_APEX, SPINE_WORKSPACE_APP } from "./lib/runtime-url-bindings";

/** Apex public-site ownership only. Domain roots and identity/protocol hosts have their own owners. */
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const hostname = (request.headers.get("host") ?? url.hostname)
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
  const apex = new URL(SPINE_WORKSPACE_APEX).hostname;
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
  if (hostname !== apex && hostname !== `www.${apex}` && !local)
    return new NextResponse(null, { status: 404 });

  if (
    url.pathname.startsWith("/_next") ||
    url.pathname.startsWith("/api") ||
    url.pathname.includes(".")
  )
    return NextResponse.next();
  if (
    url.pathname === "/login" ||
    url.pathname.startsWith("/login/") ||
    url.pathname === "/signup" ||
    url.pathname.startsWith("/signup/")
  ) {
    return NextResponse.redirect(new URL(url.pathname + url.search, SPINE_WORKSPACE_APP), 302);
  }
  if (url.pathname === "/auth" || url.pathname.startsWith("/auth/")) {
    return NextResponse.redirect(
      new URL((url.pathname.replace(/^\/auth/, "") || "/login") + url.search, AUTH_ORIGIN),
      302
    );
  }
  if (url.pathname === "/app" || url.pathname.startsWith("/app/")) {
    return NextResponse.redirect(
      new URL((url.pathname.replace(/^\/app/, "") || "/") + url.search, SPINE_WORKSPACE_APP),
      302
    );
  }
  const solution = solutionEntryRedirect(url.pathname, url.search);
  if (solution) return NextResponse.redirect(new URL(solution, url), 302);
  const company = companyRedirectFor(url.pathname);
  if (company) return NextResponse.redirect(company, 302);
  const retired = retiredRouteRedirect(url.pathname);
  if (retired) return NextResponse.redirect(new URL(retired + url.search, url), 308);
  if (isApexProductPath(url.pathname)) return NextResponse.next();
  return NextResponse.next(); // Unknown paths reach the real app 404.
}
export const config = { matcher: ["/((?!_next|api|favicon|icon|og\\.png|rss\\.xml|sitemap).*)"] };
