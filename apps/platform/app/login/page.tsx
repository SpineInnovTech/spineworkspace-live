import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ConsoleSignIn } from "@/components/auth/console-sign-in";
import { consoleDestination } from "@/lib/console-login";
import { consoleAuthUrl, workbenchOrigin } from "@/lib/server/auth-config";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administrator sign-in · Platform Console",
  robots: { index: false, follow: false },
};

/**
 * Platform Console administrator sign-in (ADR-2026-11-20-01). One Auth is the
 * identity authority; the Gateway decides membership and role after sign-in.
 */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;
  const viewer = await getViewer();
  if (viewer) redirect(consoleDestination(nextPath, viewer.platformOwner));
  return <ConsoleSignIn authUrl={consoleAuthUrl()} next={nextPath} workbenchOrigin={workbenchOrigin()} />;
}
