import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { estateProjectionLabels, isVercelDeploymentHostname, isVercelServicesEnabled, resolveSolutionEntry, safeWorkspacePath } from "@spineworkspace/workbench-config";
import { appAuthUrl } from "./lib/site-links";
import { DEV_PREVIEW_HOST, marketingPublicRequestOrigin } from "./lib/public-request-origin";
import { isVercelPreview } from "./lib/vercel-preview";

import { launchSolutionApexRedirect, launchSolutionByApexPath } from "./lib/launch-solutions";
import { companyRedirectFor, isApexProductPath, retiredRouteRedirect } from "./lib/product-paths";
import { subdomainWorkspaceUrl } from "./lib/runtime-url-bindings";
import {
  AUTH_ORIGIN,
  isDoorHostLabel,
  lensSignInUrl,
  lensSignUpUrl,
  lensPostAuthNextPath,
  SPINE_WORKSPACE_APP,
} from "./lib/workspace-lenses";

/** Work-domain labels beyond public lens doors — not served by this app. */
const WORK_PROJECTION_HOST_LABELS = new Set(estateProjectionLabels());

/** Public shortcuts share one auth destination on apex and solution doors. */
function authAction(pathname: string): "login" | "signup" | null {
  const path = pathname.replace(/\/$/, "");
  if (path === "/login" || path.startsWith("/login/")
    || ["/auth", "/auth/login", "/auth/sign-in"].includes(path)) return "login";
  if (path === "/signup" || path.startsWith("/signup/")
    || ["/auth/signup", "/auth/sign-up"].includes(path)) return "signup";
  return null;
}

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  if (isVercelServicesEnabled(process.env)) {
    const publicOrigin = marketingPublicRequestOrigin(request.headers, process.env, request.url);
    if (!publicOrigin) return new NextResponse(null, { status: 404 });
    const publicUrl = new URL(publicOrigin);
    url.host = publicUrl.host;
    url.port = publicUrl.port;
    url.protocol = publicUrl.protocol;
  }
  const hostname = isVercelServicesEnabled(process.env) ? url.host : request.headers.get("host") || url.hostname;
  const requestedNext = safeWorkspacePath(
    url.searchParams.get("next") ?? url.searchParams.get("returnTo") ?? url.searchParams.get("return"),
  );
  const action = authAction(url.pathname);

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
  const isDeploymentPreview = isVercelDeploymentHostname(hostname, process.env) || bareHost === DEV_PREVIEW_HOST;
  const parts = isLoopback ? [] : bareHost.split(".");
  const subdomain = parts.length >= 3 ? parts[0] : "";

  const isApex = isLoopback || isDeploymentPreview || !subdomain || subdomain === "www";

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
    if ((bareHost === "spineworkspace.com" || bareHost === "www.spineworkspace.com")
      && url.pathname === "/marketplace") {
      // Customer entry belongs to Web, where the destination verifies membership.
      return NextResponse.redirect(new URL("/marketplace", SPINE_WORKSPACE_APP), 302);
    }
    if (action) {
      const hint = url.searchParams.get("solution") ?? url.searchParams.get("entry_domain")
        ?? url.searchParams.get("domain") ?? url.searchParams.get("workflow");
      const solution = hint ? launchSolutionByApexPath(`/solutions/${hint}`) : null;
      const destination = solution
        ? action === "login" ? lensSignInUrl(solution.hostLabel, requestedNext) : lensSignUpUrl(solution.hostLabel, requestedNext)
        : appAuthUrl(action, { next: requestedNext ?? undefined });
      return NextResponse.redirect(new URL(destination, SPINE_WORKSPACE_APP), 302);
    }
    if (url.pathname === "/auth" || url.pathname.startsWith("/auth/")) {
      return NextResponse.redirect(new URL(url.pathname + url.search, SPINE_WORKSPACE_APP), 302);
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
      const destination = isVercelPreview() && /^\/platform(?:\/|$)/.test(retired) ? `/_marketing${retired}` : retired;
      return NextResponse.redirect(new URL(destination + url.search, url), 308);
    }
    // Launch solution detail pages live on subdomain DomainDoors (Content Master).
    // Bypass redirect when previewing locally or via ?preview=1.
    const isLocalOrPreview = isLoopback || isDeploymentPreview || isVercelPreview() || url.searchParams.get("preview") === "1";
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

  // Lens doors and solution composition hosts (ADR-2026-11-16-06) are public doors.
  if (isDoorHostLabel(subdomain)) {
    if (action === "login") {
      return NextResponse.redirect(new URL(lensSignInUrl(subdomain, requestedNext), SPINE_WORKSPACE_APP), 302);
    }
    if (action === "signup") {
      return NextResponse.redirect(new URL(lensSignUpUrl(subdomain, requestedNext), SPINE_WORKSPACE_APP), 302);
    }
    if (url.pathname === "/workspace" || url.pathname.startsWith("/workspace/")) {
      const destination = new URL(url.pathname + url.search + url.hash, SPINE_WORKSPACE_APP);
      if (["/workspace", "/workspace/my-work"].includes(url.pathname.replace(/\/$/, ""))) {
        // Already-signed-in users skip auth handoff. Use the same registered
        // entry path as its CTA (including Founder Overview and Personal notes).
        const requestedProjection = resolveSolutionEntry(url.searchParams.get("projection"))?.operationalProjection;
        destination.pathname = lensPostAuthNextPath(requestedProjection ?? subdomain);
        destination.searchParams.delete("projection");
      }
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

/** Existing route tests call this name. Next.js invokes `proxy` on the Node runtime. */
export const middleware = proxy;
