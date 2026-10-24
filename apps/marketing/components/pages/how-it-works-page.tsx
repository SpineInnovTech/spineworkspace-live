import Link from "next/link";
import { ArrowRight, CheckCheck, Link2, Sparkles } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { WorkbenchHeroPreview } from "@/components/workbench/workbench-hero-preview";
import { ROUTE_HERO } from "@/lib/route-content";

const STEPS = [
  { title: "Connect the context", body: "Choose the account or decision. Bring its permitted records and evidence into view.", icon: Link2 },
  { title: "Prepare with your Twin", body: "Ask what changed. Inspect the sources and refine a proposed next step.", icon: Sparkles },
  { title: "Review and continue", body: "Apply the required approval. Track the observed result and keep the next checkpoint.", icon: CheckCheck },
];
export function HowItWorksPage() {
  return <ProductFrame>
    <PageHero hero={{ ...ROUTE_HERO["/how-it-works"], visualSlug: undefined }} />
    <section className="ws-home-section" aria-label="The three-step workflow"><ol className="ws-simple-flow">{STEPS.map((step, index) => <li key={step.title}><div className="ws-simple-flow-icon"><step.icon size={23} aria-hidden="true" /><span>0{index + 1}</span></div><h2>{step.title}</h2><p>{step.body}</p></li>)}</ol></section>
    <section className="ws-home-section" aria-labelledby="flow-preview"><div className="ws-section-intro"><h2 id="flow-preview">See each step in the workspace.</h2></div><div className="ws-demo-product"><WorkbenchHeroPreview /></div></section>
    <section className="ws-final-cta ws-page-final-cta"><h2>Start with your team’s workflow.</h2><Link className="ws-btn ws-btn-primary" href="/get-started">Get started<ArrowRight size={16} aria-hidden="true" /></Link></section>
  </ProductFrame>;
}
