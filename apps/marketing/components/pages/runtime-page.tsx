import { ProductDetail, type DetailFeature } from "@/components/product-detail";

/** Concise founder revision, 24 October 2026. */
export function RuntimePage() {
  return <ProductDetail {...{
  "path": "/platform/runtime",
  "sectionTitle": "Three ways a request can resolve.",
  "features": [
    {
      "title": "Allowed",
      "body": "The operation fits its authorization and policy.",
      "icon": "workflow"
    },
    {
      "title": "Approval required",
      "body": "A designated person reviews the proposal before execution.",
      "icon": "people"
    },
    {
      "title": "Blocked",
      "body": "The required authority or policy conditions are missing.",
      "icon": "control"
    }
  ] as DetailFeature[],
  "next": {
    "heading": "Review your governance requirements.",
    "label": "Discuss governance",
    "href": "/contact?topic=security"
  },
  "note": {
    "title": "Track the result, not just the request",
    "body": "Accepted, attempted and verified are different states. Unresolved outcomes stay visible."
  }
}} />;
}
