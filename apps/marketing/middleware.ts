import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { estateProjectionLabels, safeWorkspacePath } from "@spineworkspace/workbench-config";
import { appAuthUrl } from "./lib/site-links";

import { launchSolutionApexRedirect } from "./lib/launch-solutions";
import { companyRedirectFor, isApexProductPath, retiredRouteRedirect } from "./lib/product-paths";
import { subdomainWorkspaceUrl } from "./lib/runtime-url-bindings";
import {
  AUTH_ORIGIN,
  LENS_HOST_LABELS,
  lensSignInUrl,
  lensSignUpUrl,
  SPINE_WORKSPACE_APP,
} from "./lib/workspace-lenses";

/** Work-domain labels beyond public lens doors — not served by this app. */
const WORK_PROJECTION_HOST_LABELS = new Set(estateProjectionLabels());

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const hostname = request.headers.get("host") || url.hostname;
  const requestedNext = safeWorkspacePath(
    url.searchParams.get("next") ?? url.searchParams.get("returnTo") ?? url.searchParams.get("return"),
  );

  if (
    url.pathname.startsWith("/_next") ||
    url.pathname.startsWith("/api") ||
    url.pathname.startsWith("/favicon") ||
    url.pathname.startsWith("/icon") ||
    url.pathname.startsWith("/og.png") ||
    url.pathname.startsWith("/rss.xml") ||
    url.pathname.startsWith("/sitemap") ||
    url.pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const bareHost = hostname.split(":")[0]?.toLowerCase() ?? "";
  const isLoopback =
    bareHost === "localhost" ||
    bareHost === "127.0.0.1" ||
    bareHost === "::1" ||
    bareHost === "[::1]";
  const parts = isLoopback ? [] : bareHost.split(".");
  const subdomain = parts.length >= 3 ? parts[0] : "";

  const isApex = isLoopback || !subdomain || subdomain === "www";

  // Parent marketing is a separate deploy — not this app.
  if (
    subdomain === "spineinnovlabs" ||
    subdomain === "spineinnovtech" ||
    bareHost === "spineinnovtech.com" ||
    bareHost === "www.spineinnovtech.com" ||
    bareHost === "spineinnovlabs.com" ||
    bareHost === "www.spineinnovlabs.com"
  ) {
    return new NextResponse(null, { status: 404 });
  }

  if (isApex) {
    if (url.pathname === "/login" || url.pathname.startsWith("/login/")) {
      return NextResponse.redirect(appAuthUrl("login", { next: requestedNext ?? undefined }), 302);
    }
    if (url.pathname === "/signup" || url.pathname.startsWith("/signup/")) {
      return NextResponse.redirect(appAuthUrl("signup", { next: requestedNext ?? undefined }), 302);
    }
    if (url.pathname === "/auth" || url.pathname.startsWith("/auth/")) {
      const suffix = url.pathname.slice("/auth".length);
      const dest = !suffix || suffix === "/" || suffix === "/login" ? "/login"
        : suffix === "/signup" || suffix === "/sign-up" ? "/signup"
        : url.pathname;
      return NextResponse.redirect(new URL(dest + url.search, SPINE_WORKSPACE_APP), 302);
    }
    if (url.pathname === "/app" || url.pathname.startsWith("/app/")) {
      const dest = url.pathname.replace(/^\/app/, "") || "/";
      return NextResponse.redirect(new URL(dest + url.search, SPINE_WORKSPACE_APP), 302);
    }
    const companyDestination = companyRedirectFor(url.pathname);
    if (companyDestination) {
      return NextResponse.redirect(companyDestination, 302);
    }
    // Retired product-site routes move permanently to their closest new route.
    const retired = retiredRouteRedirect(url.pathname);
    if (retired) {
      return NextResponse.redirect(new URL(retired + url.search, url), 308);
    }
    // Launch solution detail pages live on subdomain DomainDoors (Content Master).
    // Bypass redirect when previewing locally or via ?preview=1.
    const isLocalOrPreview = isLoopback || url.searchParams.get("preview") === "1";
    if (!isLocalOrPreview) {
      const launchDoor = launchSolutionApexRedirect(url.pathname);
      if (launchDoor) {
        return NextResponse.redirect(new URL(launchDoor + url.search), 308);
      }
    }
    // One of the product routes → serve it.
    if (isApexProductPath(url.pathname)) {
      return NextResponse.next();
    }
    // Unknown path → let the app render a real 404 (section 25 copy).
    // No redirect home: a missing page must return a 404 status.
    return NextResponse.next();
  }

  if (LENS_HOST_LABELS.has(subdomain)) {
    if (url.pathname === "/login" || url.pathname.startsWith("/login/")) {
      return NextResponse.redirect(lensSignInUrl(subdomain, requestedNext), 302);
    }
    if (url.pathname === "/signup" || url.pathname.startsWith("/signup/")) {
      return NextResponse.redirect(lensSignUpUrl(subdomain, requestedNext), 302);
    }
    if (url.pathname === "/workspace" || url.pathname.startsWith("/workspace/")) {
      const destination = new URL(url.pathname + url.search, SPINE_WORKSPACE_APP);
      destination.searchParams.set("entry_domain", subdomain);
      return NextResponse.redirect(destination, 302);
    }
    if (url.pathname !== "/") {
      return NextResponse.redirect(new URL("/", url), 302);
    }
    return NextResponse.next();
  }

  if (WORK_PROJECTION_HOST_LABELS.has(subdomain)) {
    return new NextResponse(null, { status: 404 });
  }

  const dedicatedHostRedirects: Record<string, string> = {
    activation: subdomainWorkspaceUrl("activation"),
    auth: AUTH_ORIGIN,
    app: SPINE_WORKSPACE_APP,
    onboarding: subdomainWorkspaceUrl("onboarding"),
  };

  const dedicatedOrigin = dedicatedHostRedirects[subdomain];
  if (dedicatedOrigin) {
    // If this Worker is accidentally bound to a dedicated host, do not loop.
    if (new URL(dedicatedOrigin).host === bareHost) return new NextResponse(null, { status: 404 });
    return NextResponse.redirect(new URL(url.pathname + url.search, dedicatedOrigin), 302);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|favicon|icon|og\\.png|rss\\.xml|sitemap).*)"],
};
