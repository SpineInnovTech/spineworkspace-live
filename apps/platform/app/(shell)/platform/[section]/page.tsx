import { notFound, redirect } from "next/navigation";
import { platformSectionRedirects } from "@/lib/legacy-platform-redirects";

/**
 * `/platform/*` opens the catalog screen that owns the capability.
 * Destinations come from `legacy-platform-redirects.json`.
 */
export default async function PlatformSectionRedirect({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const target = platformSectionRedirects[section.toLowerCase()];
  if (!target) notFound();
  redirect(target);
}
