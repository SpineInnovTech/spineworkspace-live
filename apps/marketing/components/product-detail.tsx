import Link from "next/link";
import { ArrowRight, Database, FileText, GitBranch, Layers, Link2, ShieldCheck, Sparkles, Users, Workflow } from "lucide-react";
import { MagicCard } from "@spineworkspace/design-system/components/magicui/magic-card";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { WorkbenchHeroPreview } from "@/components/workbench/workbench-hero-preview";
import { ROUTE_HERO } from "@/lib/route-content";

const ICONS = { context: Database, work: Layers, evidence: FileText, continuity: GitBranch, connection: Link2, control: ShieldCheck, twin: Sparkles, people: Users, workflow: Workflow };
export interface DetailFeature { title: string; body: string; icon: keyof typeof ICONS; href?: string }
export function ProductDetail({ path, sectionTitle, features, note, next }: {
  path: string; sectionTitle: string; features: DetailFeature[];
  note?: { title: string; body: string; href?: string; label?: string };
  next: { heading: string; label: string; href: string };
}) {
  return <ProductFrame>
    <PageHero hero={path === "/platform/workbench" ? { ...ROUTE_HERO[path], visualSlug: undefined } : ROUTE_HERO[path]} />
    {path === "/platform/workbench" ? <section className="ws-home-section ws-solution-story-preview" aria-label="Actual Workbench screenshots"><WorkbenchHeroPreview /></section> : null}
    <section className="ws-home-section" aria-labelledby="detail-title">
      <div className="ws-section-intro"><h2 id="detail-title">{sectionTitle}</h2></div>
      <div className={`ws-detail-grid ${features.length === 4 ? "ws-detail-grid-four" : ""}`}>{features.map(feature => {
        const Icon = ICONS[feature.icon];
        return <MagicCard className="ws-detail-card" innerClassName="ws-detail-card-inner" key={feature.title}>
          <span className="ws-detail-icon"><Icon size={24} aria-hidden="true" /></span><h3>{feature.title}</h3><p>{feature.body}</p>
          {feature.href ? <Link className="ws-story-link" href={feature.href}>Explore<ArrowRight size={15} aria-hidden="true" /><span className="sr-only">{feature.title}</span></Link> : null}
        </MagicCard>;
      })}</div>
      {note ? <aside className="ws-detail-note"><div><h3>{note.title}</h3><p>{note.body}</p></div>{note.href ? <Link className="ws-story-link" href={note.href}>{note.label ?? "Learn more"}<ArrowRight size={15} aria-hidden="true" /></Link> : null}</aside> : null}
    </section>
    <section className="ws-final-cta ws-page-final-cta"><h2>{next.heading}</h2><Link className="ws-btn ws-btn-primary" href={next.href}>{next.label}<ArrowRight size={16} aria-hidden="true" /></Link></section>
  </ProductFrame>;
}
