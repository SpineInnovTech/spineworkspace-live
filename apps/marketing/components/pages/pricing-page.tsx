import { ProductDetail, type DetailFeature } from "@/components/product-detail";

/** Concise founder revision, 24 October 2026. */
export function PricingPage() {
  return <ProductDetail {...{
  "path": "/pricing",
  "sectionTitle": "What we scope together.",
  "features": [
    {
      "title": "One workflow",
      "body": "Choose a decision or recurring handoff to improve.",
      "icon": "workflow"
    },
    {
      "title": "Your team",
      "body": "Identify who prepares, reviews and approves the work.",
      "icon": "people"
    },
    {
      "title": "Your environment",
      "body": "Confirm the sources and capabilities available for the evaluation.",
      "icon": "connection"
    }
  ] as DetailFeature[],
  "next": {
    "heading": "Find the right scope for your team.",
    "label": "Request pricing",
    "href": "/contact?topic=pricing"
  },
  "note": {
    "title": "Agree the scope and commercial terms",
    "body": "We confirm included capabilities, responsibilities and third-party requirements before you proceed."
  }
}} />;
}
