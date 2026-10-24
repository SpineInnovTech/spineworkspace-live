import Link from "next/link";
import { ArrowRight, CheckCheck, Layers, Sparkles } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { SolutionWorkbenchPreview, type SolutionDomain } from "@/components/solution-workbench-preview";
import type { RouteHero } from "@/lib/route-content";
const ICONS = [Layers, Sparkles, CheckCheck];
export function SolutionStory({ hero, domain, steps, evaluation = false }: {
  hero: RouteHero; domain: SolutionDomain; steps: { title: string; body: string }[]; evaluation?: boolean;
}) {
  return <ProductFrame><PageHero hero={{ ...hero, visualSlug: undefined }} />
    <section className="ws-home-section ws-solution-story-preview" aria-label="Illustrative Workbench view"><SolutionWorkbenchPreview domain={domain} /></section>
    <section className="ws-home-section" aria-labelledby="solution-steps"><div className="ws-section-intro"><h2 id="solution-steps">A workflow to explore.</h2></div><ol className="ws-simple-flow">{steps.map((step, index) => {
      const Icon = ICONS[index];
      return <li key={step.title}><div className="ws-simple-flow-icon"><Icon size={23} aria-hidden="true" /><span>0{index + 1}</span></div><h3>{step.title}</h3><p>{step.body}</p></li>;
    })}</ol>{evaluation ? <p className="ws-demo-caption">Evaluated individually. Supported sources, actions and scope are confirmed with your team.</p> : null}</section>
    {hero.primary ? <section className="ws-final-cta ws-page-final-cta"><h2>Bring your team’s workflow.</h2><Link className="ws-btn ws-btn-primary" href={hero.primary.href}>{hero.primary.label}<ArrowRight size={16} aria-hidden="true" /></Link></section> : null}
  </ProductFrame>;
}
