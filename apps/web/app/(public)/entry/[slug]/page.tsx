import { notFound, redirect } from "next/navigation";
import { publicSolutionEntryUrl, resolveSurface } from "@spineworkspace/workbench-config";

/** Compatibility entry only. Public solution content belongs to the canonical host root. */
export default async function EntryPage({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const values = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (typeof value === "string") query.set(key, value);
  const target = publicSolutionEntryUrl(slug, query.toString());
  if (target) redirect(target);
  if (slug === "personal") redirect("/login?next=%2Fpersonal");
  if (resolveSurface(slug)) redirect("https://spineworkspace.com/#solutions");
  notFound();
}
