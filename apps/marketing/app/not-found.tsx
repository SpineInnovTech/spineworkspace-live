import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { ProductFrame } from "@/components/product-frame";

/**
 * Real 404 (section 25). Next renders this with a 404 status for unmatched
 * routes; the apex middleware lets unknown paths fall through to here rather
 * than redirecting home.
 */
export default function NotFound() {
  return (
    <ProductFrame>
      <section className="ws-page-hero ws-page-hero-centered" aria-labelledby="not-found-title">
        <div className="ws-page-hero-copy">
          <p className="ws-eyebrow">404</p>
          <h1 id="not-found-title" className="ws-page-title">
            We couldn&rsquo;t find that page.
          </h1>
          <p className="ws-page-lead">
            Explore how SpineWorkspace works, review the initial workflows or return to the homepage.
          </p>
          <div className="ws-cta-row">
            <Link className="ws-btn ws-btn-primary" href="/">
              Back to home <ArrowRight size={16} />
            </Link>
            <Link className="ws-btn ws-btn-secondary" href="/solutions">
              Explore solutions
            </Link>
          </div>
        </div>
      </section>
    </ProductFrame>
  );
}
