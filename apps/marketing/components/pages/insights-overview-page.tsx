import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { MagicCard } from "@spineworkspace/design-system/components/magicui/magic-card";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ROUTE_HERO } from "@/lib/route-content";
const ARTICLES = [
  { category: "Account Success", title: "The story behind the status", body: "Prepare an account review around the decision that matters.", href: "/insights/account-review" },
  { category: "Technical Account Success", title: "Beyond the incident", body: "Connect the technical investigation to the customer commitment.", href: "/insights/technical-escalation" },
  { category: "Continuity", title: "A handoff that carries the decision", body: "Give the next person evidence, ownership and a clear checkpoint.", href: "/insights/continuity-handoff" },
];
export function InsightsOverviewPage() {
  return <ProductFrame><PageHero hero={ROUTE_HERO["/insights"]} /><section className="ws-home-section" aria-label="Perspectives"><div className="ws-detail-grid">{ARTICLES.map(article => <MagicCard className="ws-detail-card" innerClassName="ws-detail-card-inner" key={article.href}><span className="ws-detail-icon"><BookOpen size={23} aria-hidden="true" /></span><span className="ws-card-topline">{article.category}</span><h2>{article.title}</h2><p>{article.body}</p><Link className="ws-story-link" href={article.href}>Read the perspective<ArrowRight size={15} aria-hidden="true" /></Link></MagicCard>)}</div></section></ProductFrame>;
}
