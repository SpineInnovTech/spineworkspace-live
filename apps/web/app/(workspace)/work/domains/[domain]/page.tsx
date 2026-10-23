import { notFound, redirect } from "next/navigation";
import { domainViewPath, resolveDomainRoute } from "@spineworkspace/workbench-config";
import { projectionHomeViewPath, resolveProjectionLabel } from "@/lib/projection-registry/registry";

export default async function DomainWorkIndex({ params, searchParams }: { params: Promise<{ domain: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ domain }, query] = await Promise.all([params, searchParams]);
  const projection = Array.isArray(query.projection) ? query.projection[0] : query.projection;
  const context = resolveDomainRoute(domain, projection);
  if (!context) notFound();
  const path = domainViewPath(domain, context.projectionId ? projectionHomeViewPath(resolveProjectionLabel(context.projectionId)!) : "all-work", context.projectionId);
  const destination = new URL(path, "https://product.invalid");
  for (const [key, value] of Object.entries(query)) {
    if (destination.searchParams.has(key)) continue;
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) destination.searchParams.append(key, item);
  }
  redirect(destination.pathname + destination.search);
}
