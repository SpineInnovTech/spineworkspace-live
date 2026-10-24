import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { ProductFrame } from "@/components/product-frame";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/thank-you"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  robots: { index: false, follow: false },
  alternates: { canonical: "/thank-you" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/thank-you",
  },
};

export default function ThankYouPage() {
  return (
    <ProductFrame>
      <section className="ws-page-hero ws-page-hero-centered" aria-labelledby="thank-you-title">
        <div className="ws-page-hero-copy">
          <p className="ws-eyebrow">{hero.eyebrow}</p>
          <h1 id="thank-you-title" className="ws-page-title">
            {hero.heading}
          </h1>
          {hero.intro.map((paragraph) => (
            <p className="ws-page-lead" key={paragraph}>
              {paragraph}
            </p>
          ))}
          <div className="ws-cta-row">
            <Link className="ws-btn ws-btn-primary" href="/">
              Return to SpineWorkspace <ArrowRight size={16} />
            </Link>
            <Link className="ws-btn ws-btn-secondary" href="/how-it-works">
              Explore how it works
            </Link>
          </div>
        </div>
      </section>
    </ProductFrame>
  );
}
