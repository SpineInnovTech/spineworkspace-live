import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ConsoleSignIn } from "@/components/auth/console-sign-in";
import {
  CONSOLE_SIGNUP_RETURN_COOKIE,
  consoleDestination,
  readSignupReturn,
} from "@/lib/console-login";
import { consoleAuthUrl, workbenchOrigin } from "@/lib/server/auth-config";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in · Platform Console",
  robots: { index: false, follow: false },
};

/**
 * Platform Console administrator sign-in (ADR-2026-11-20-01). One Auth is the
 * identity authority; the Gateway decides membership and role after sign-in.
 * When Create Account sent the reader to the Workbench, the preserved return
 * is restored here so the readiness destination survives the round trip.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; social?: string | string[]; error?: string | string[]; social_error?: string | string[] }>;
}) {
  const { next, social, error, social_error } = await searchParams;
  let nextPath = typeof next === "string" ? next : undefined;
  if (!nextPath) {
    const jar = await cookies();
    nextPath = readSignupReturn(jar.get(CONSOLE_SIGNUP_RETURN_COOKIE)?.value) ?? undefined;
  }
  const socialCallback = social === "1";
  const socialError = typeof error === "string" ? error : typeof social_error === "string" ? social_error : undefined;
  const viewer = await getViewer();
  if (viewer) redirect(consoleDestination(nextPath));
  return (
    <ConsoleSignIn
      authUrl={consoleAuthUrl()}
      next={nextPath}
      workbenchOrigin={workbenchOrigin()}
      socialCallback={socialCallback}
      socialError={socialError}
    />
  );
}
