import { ProductDetail, type DetailFeature } from "@/components/product-detail";

/** Concise founder revision, 24 October 2026. */
export function ConnectionsPage() {
  return <ProductDetail {...{
  "path": "/connections",
  "sectionTitle": "Connect around the work.",
  "features": [
    {
      "title": "Choose the context",
      "body": "Start with the account, question or decision that matters.",
      "icon": "context"
    },
    {
      "title": "Reuse compatible connections",
      "body": "Work through approved host or managed-provider interfaces.",
      "icon": "connection"
    },
    {
      "title": "Confirm the scope",
      "body": "Check what can be read, what can change and who approves.",
      "icon": "control"
    }
  ] as DetailFeature[],
  "next": {
    "heading": "Bring your tools and one workflow.",
    "label": "Discuss connections",
    "href": "/contact?topic=connections"
  },
  "note": {
    "title": "Your tools keep their credentials",
    "body": "Access follows each source’s permissions. Additional consent or setup may be needed."
  }
}} />;
}
