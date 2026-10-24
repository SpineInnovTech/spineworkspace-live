import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";

import { ProductFrame } from "@/components/product-frame";
import { INQUIRY_CONFIRMATION_COOKIE } from "@/lib/inquiry-confirmation";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/thank-you"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  robots: { index: false, follow: false },
  alternates: { canonical: "/thank-you" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/thank-you",
  },
};

export default async function ThankYouPage() {
  const accepted = (await cookies()).get(INQUIRY_CONFIRMATION_COOKIE)?.value === "1";
  if (!accepted) redirect("/contact");

  return (
    <ProductFrame>
      <section className="ws-page-hero ws-page-hero-centered" aria-labelledby="thank-you-title">
        <div className="ws-page-hero-copy">
          <span className="ws-confirmation-icon" aria-hidden="true">
            <CheckCircle2 size={26} />
          </span>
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
