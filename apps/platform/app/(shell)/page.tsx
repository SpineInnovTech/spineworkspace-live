import { redirect } from "next/navigation";

/**
 * The Board's entry point is /overview.
 *
 * This route previously rendered a static overview built from hardcoded
 * counts. It now redirects so there is exactly one overview implementation,
 * and that implementation reads every number from an authority.
 */
export default function PlatformIndexPage() {
  redirect("/overview");
}
