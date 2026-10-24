import { ProductDetail, type DetailFeature } from "@/components/product-detail";

/** Concise founder revision, 24 October 2026. */
export function WhyPage() {
  return <ProductDetail {...{
  "path": "/why",
  "sectionTitle": "Built for continuity.",
  "features": [
    {
      "title": "Less reconstruction",
      "body": "Keep the account story available when the work changes hands.",
      "icon": "context"
    },
    {
      "title": "Better preparation",
      "body": "Give people and AI the evidence behind the next step.",
      "icon": "twin"
    },
    {
      "title": "Human authority",
      "body": "Keep the decision and its outcome with the people responsible.",
      "icon": "people"
    }
  ] as DetailFeature[],
  "next": {
    "heading": "See the workspace behind the idea.",
    "label": "See how it works",
    "href": "/how-it-works"
  }
}} />;
}
