import type { Metadata } from "next";
import Link from "@/components/marketing-link";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { filterMarketplace, GATEWAY_CATALOG, loadPublicMarketplace, MARKETPLACE_SOURCE, type MarketplaceListing } from "@/lib/public-marketplace";
import { ROUTE_HERO } from "@/lib/route-content";
import { marketingPreviewHref } from "@/lib/vercel-preview";

const hero = ROUTE_HERO["/marketplace"];
export const metadata: Metadata = { title: hero.title, description: hero.description, alternates: { canonical: "/marketplace" } };
const pageSize = 24;
type SearchParams = Record<string, string | string[] | undefined>;
const scalar = (value: SearchParams[string], max = 160) => typeof value === "string" ? value.trim().slice(0, max) : "";
function href(values: Record<string, string | number>) {
  const query = new URLSearchParams(Object.entries(values).filter(([, value]) => value !== "").map(([key, value]) => [key, String(value)]));
  return `/marketplace${query.size ? `?${query}` : ""}#catalogue`;
}

function ListingDetails({ item }: { item: MarketplaceListing }) {
  return <Card className="min-w-0">
    <CardHeader>
      <CardTitle className="break-words text-lg">{item.name}</CardTitle>
      <p className="text-sm text-muted-foreground">{item.category} · {item.availability}</p>
    </CardHeader>
    <CardContent className="space-y-4 text-sm">
      <p>{item.description || "The source catalogue does not publish a description for this listing."}</p>
      <dl className="space-y-2 break-words">
        {[["Category", item.category], ["Domains", item.domains.join(", ")], ...item.details].map(([label, value]) => (
          <div key={label} className="border-t border-border pt-2">
            <dt className="font-semibold">{label}</dt><dd className="text-muted-foreground">{value || "Not published"}</dd>
          </div>
        ))}
      </dl>
    </CardContent>
  </Card>;
}

async function Catalogue({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const catalogue = await loadPublicMarketplace().catch(() => null);
  if (!catalogue) return <Card><CardContent className="space-y-3 text-sm" role="status">
    <p>The pinned catalogue is temporarily unavailable. No installation status can be confirmed.</p>
    <Button asChild variant="outline" className="min-h-11"><Link href="/marketplace">Try again</Link></Button>
  </CardContent></Card>;
  const { listings, domains } = catalogue;
  const categories = [...new Set(listings.map(item => item.category))].sort();
  const q = scalar(params.q);
  const category = scalar(params.category);
  const domain = scalar(params.domain);
  const selected = scalar(params.listing);
  const byId = new Map(listings.map(item => [item.id, item]));
  const compared = [...new Set(scalar(params.compare, 482).split(","))].filter(id => byId.has(id)).slice(0, 3);
  const filtered = filterMarketplace(listings, q, category, domain);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.max(1, Math.min(pages, Number.parseInt(scalar(params.page), 10) || 1));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const context = { q, category, domain, page, compare: compared.join(",") };
  const listing = byId.get(selected);

  return <>
    <p className="text-sm text-muted-foreground">{listings.length.toLocaleString("en-US")} public listings across {domains.length} domain packs. A listing does not establish an installation, connection, authorization, or activation.</p>
    <form key={JSON.stringify([q, category, domain])} method="get" action={marketingPreviewHref("/marketplace#catalogue")} className="grid items-end gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]">
      <label className="space-y-1 text-sm font-medium">
        <span>Search listings</span>
        <Input className="min-h-11" name="q" type="search" placeholder="Name, capability, or tool" defaultValue={q} maxLength={160} />
      </label>
      {[{ name: "category", label: "Category", value: category, options: categories }, { name: "domain", label: "Domain", value: domain, options: domains }].map(filter => (
        <label key={filter.name} className="min-w-0 space-y-1 text-sm font-medium">
          <span>{filter.label}</span>
          <Input className="min-h-11" name={filter.name} list={`marketplace-${filter.name}`} placeholder={`All ${filter.name === "category" ? "categories" : "domains"}`} defaultValue={filter.value} maxLength={160} />
          <datalist id={`marketplace-${filter.name}`}>{filter.options.map(label => <option key={label} value={label} />)}</datalist>
        </label>
      ))}
      {compared.length > 0 && <Input type="hidden" name="compare" value={compared.join(",")} />}
      <Button type="submit" className="min-h-11">Apply filters</Button>
    </form>
    {selected && <section aria-label="Listing details" className="space-y-2">
      {listing ? <ListingDetails item={listing} /> : <p role="status" className="text-sm">This listing is not in the public catalogue.</p>}
      <Button asChild variant="outline" className="min-h-11"><Link href={href(context)} prefetch={false}>Close details</Link></Button>
    </section>}
    {compared.length > 0 && <section aria-label="Compare listings" className="space-y-3">
      <p className="font-semibold">Compare listings ({compared.length}/3)</p>
      <div className="grid gap-3 md:grid-cols-3">
        {compared.map(id => {
          const item = byId.get(id)!;
          return <div key={id} className="min-w-0 space-y-2">
            <ListingDetails item={item} />
            <Button asChild variant="outline" className="min-h-11"><Link href={href({ ...context, compare: compared.filter(value => value !== id).join(",") })} prefetch={false} aria-label={`Remove ${item.name} (${item.category}) from comparison`}>Remove</Link></Button>
          </div>;
        })}
      </div>
    </section>}
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p role="status" className="text-sm">{filtered.length.toLocaleString("en-US")} matching listings · Page {page} of {pages}</p>
      {(q || category || domain) && <Button asChild variant="ghost" className="min-h-11"><Link href={href({ compare: context.compare })}>Clear filters</Link></Button>}
    </div>
    {visible.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map(item => <Card key={item.id} className="min-w-0">
        <CardHeader>
          <div><Badge variant="secondary">{item.category}</Badge></div>
          <CardTitle className="break-words text-lg">{item.name}</CardTitle>
          <p className="text-sm text-muted-foreground">{item.availability}</p>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" className="min-h-11"><Link href={href({ ...context, listing: item.id })} prefetch={false} aria-label={`Details for ${item.name} (${item.category})`}>Details</Link></Button>
          {!compared.includes(item.id) && compared.length < 3 &&
            <Button asChild variant="ghost" className="min-h-11"><Link href={href({ ...context, compare: [...compared, item.id].join(",") })} prefetch={false} aria-label={`Compare ${item.name} (${item.category})`}>Compare</Link></Button>}
        </CardContent>
      </Card>)}
    </div> : <p className="rounded-xl border border-border p-4 text-sm">No listings match these filters. Clear a filter or try a different search.</p>}
    {pages > 1 && <nav aria-label="Catalogue pages" className="flex flex-wrap justify-center gap-2">
      {page > 1 && <Button asChild variant="outline" className="min-h-11"><Link href={href({ ...context, page: page - 1 })}>Previous page</Link></Button>}
      {page < pages && <Button asChild variant="outline" className="min-h-11"><Link href={href({ ...context, page: page + 1 })}>Next page</Link></Button>}
    </nav>}
  </>;
}

export default function MarketplacePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <ProductFrame>
    <PageHero badge={hero.eyebrow} headline={hero.heading} subhead={hero.intro[0]} primaryCta={hero.primary} secondaryCta={hero.secondary} />
    <section id="catalogue" aria-label="Marketplace catalogue" className="mx-auto max-w-7xl scroll-mt-28 space-y-5 px-5 py-10 sm:px-8">
      <Catalogue searchParams={searchParams} />
      <div className="flex flex-wrap gap-2 border-t border-border pt-4">
        <Button asChild variant="link" className="min-h-11"><Link href={MARKETPLACE_SOURCE}>Pinned catalogue source</Link></Button>
        <Button asChild variant="link" className="min-h-11"><Link href={GATEWAY_CATALOG}>Gateway connector catalogue</Link></Button>
      </div>
    </section>
  </ProductFrame>;
}
