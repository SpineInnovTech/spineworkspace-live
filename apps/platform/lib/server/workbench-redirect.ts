import "server-only";
import { notFound, redirect } from "next/navigation";
import { workbenchOrigin } from "./auth-config";

/**
 * Sends a retired Console URL to its home in the Workbench. The Console serves
 * platform management only; domain work and personal work live in the Workbench.
 * Without a configured Workbench origin the URL is not served here (404).
 */
export function redirectToWorkbench(path: `/${string}`): never {
  const origin = workbenchOrigin();
  if (!origin) notFound();
  redirect(`${origin}${path}`);
}
