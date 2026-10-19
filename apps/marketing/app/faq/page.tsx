import type { Metadata } from "next";

import { MarketingPageHero } from "@/components/marketing-page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SITE_LINKS } from "@/lib/site-links";
import { FAQ_ITEMS } from "@/lib/solutions-and-resources";

export const metadata: Metadata = {
  title: "FAQs | Spine Workspace",
  description:
    "Answers about Spine Workspace, host connections, Spine Network MCP, business context, approvals, source systems, and access.",
};

const FAQ_GROUPS = [
  { title: "Product and context", items: FAQ_ITEMS.slice(0, 5) },
  {
    title: "Connections and continuity",
    items: [...FAQ_ITEMS.slice(5, 10), ...FAQ_ITEMS.slice(13, 15)],
  },
  {
    title: "Authority and access",
    items: [...FAQ_ITEMS.slice(10, 13), FAQ_ITEMS[15], FAQ_ITEMS[20]].filter(Boolean),
  },
  {
    title: "Platform and getting started",
    items: [...FAQ_ITEMS.slice(16, 20), FAQ_ITEMS[21]].filter(Boolean),
  },
] as const;

export default function FaqPage() {
  return (
    <ProductFrame>
      <MarketingPageHero
        id="faq-title"
        eyebrow="Clear answers"
        title="Questions worth answering clearly."
        lead="Start with the product, then go deeper into connections, authority, operations, and access."
        visualSlug="access"
        primary={{ label: "Get started", href: SITE_LINKS.signup }}
        secondary={{ label: "Contact the team", href: "/contact" }}
      />

      <div className="ws-content-sections">
        {FAQ_GROUPS.map((group, index) => (
          <section
            className={`ws-content-section ${index % 2 === 1 ? "ws-content-section-soft" : ""}`}
            aria-labelledby={`faq-group-${index}`}
            key={group.title}
          >
            <div className="ws-content-section-inner">
              <header className="ws-content-section-heading">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h2 id={`faq-group-${index}`}>{group.title}</h2>
              </header>
              <div className="ws-faq">
                {group.items.map((item) => (
                  <details className="ws-faq-item" key={item.q}>
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

      <ClaimNote />
    </ProductFrame>
  );
}
