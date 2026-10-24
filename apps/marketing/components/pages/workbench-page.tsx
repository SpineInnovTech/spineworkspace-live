import Link from "next/link";
import { ArrowRight, FileCheck2, Layers, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { WorkbenchShowcase } from "@/components/workbench-showcase";
import { ROUTE_HERO } from "@/lib/route-content";

/** The Workbench itself leads this page; supporting product detail stays brief. */
export function WorkbenchPage() {
  return (
    <ProductFrame>
      <PageHero hero={{ ...ROUTE_HERO["/platform/workbench"], visualSlug: undefined }} />
      <section className="ws-workbench-showcase" aria-labelledby="workbench-views-title">
        <div className="ws-section-intro">
          <h2 id="workbench-views-title">One Workbench. Different ways to work.</h2>
          <p>
            Explore the dashboard, canvas, records, pipeline and editing views from the actual
            product.
          </p>
        </div>
        <WorkbenchShowcase priority />
      </section>
      <section className="ws-home-section" aria-label="Working in SpineWorkspace">
        <div className="ws-workbench-principles">
          <div>
            <Layers size={22} aria-hidden="true" />
            <h2>Keep the context together.</h2>
            <p>Move between records, evidence and work without rebuilding the story.</p>
          </div>
          <div>
            <FileCheck2 size={22} aria-hidden="true" />
            <h2>Prepare before you act.</h2>
            <p>Draft the next step, review its evidence and keep the decision visible.</p>
          </div>
          <div>
            <ShieldCheck size={22} aria-hidden="true" />
            <h2>Work within your scope.</h2>
            <p>Your workspace permissions determine the records and actions available.</p>
          </div>
        </div>
      </section>
      <section className="ws-final-cta ws-page-final-cta">
        <h2>Find your domain’s Workbench.</h2>
        <Link className="ws-btn ws-btn-primary" href="/#solutions">
          Choose your domain
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </ProductFrame>
  );
}
