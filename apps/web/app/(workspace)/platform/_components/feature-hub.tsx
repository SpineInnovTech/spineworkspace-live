import Link from "next/link";
import { PLATFORM_FEATURES } from "@/lib/product-features";
const CATEGORIES = ["Connected Ecosystem", "Capability & AI Infrastructure", "Spine Intelligence", "Automation & Data", "Trust & Operations"] as const;
function category(path: string): (typeof CATEGORIES)[number] {
  if (/connected-ecosystem|activation/.test(path)) return CATEGORIES[0];
  if (/access|mcp|capability|ai-models/.test(path)) return CATEGORIES[1];
  if (/knowledge|memory|brain/.test(path)) return CATEGORIES[2];
  if (/automation|pipelines|runtime/.test(path)) return CATEGORIES[3];
  return CATEGORIES[4];
}

export function FeatureHub({ prefix = "/platform/", title = "Platform" }: { prefix?: string; title?: string }) {
  return <section className="p-6 space-y-5"><h1 className="text-2xl font-semibold">{title}</h1>
    {(prefix === "/platform/" ? CATEGORIES : [title]).map((group) => <section key={group} className="space-y-3">
    {prefix === "/platform/" && <h2 className="text-lg font-medium">{group}</h2>}
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {PLATFORM_FEATURES.filter((feature) => feature.path.startsWith(prefix) && feature.audience !== "operator" && (prefix !== "/platform/" || category(feature.path) === group)).map((feature) => <Link key={feature.path} href={feature.path} className="rounded-lg border p-4 hover:bg-muted focus-visible:ring-2">
        <span className="font-medium">{feature.title}</span>
        {feature.renderer === "unavailable" && <span className="block text-sm text-muted-foreground">Unavailable</span>}
        {feature.audience === "admin" && <span className="block text-xs text-muted-foreground">Organization administrators</span>}
      </Link>)}
    </div></section>)}
    {prefix === "/platform/" && <nav aria-label="Platform operations" className="flex flex-wrap gap-4"><Link className="underline" href="/platform/access">Access operations</Link><Link className="underline" href="/platform/console">Platform operator console</Link></nav>}
  </section>;
}
