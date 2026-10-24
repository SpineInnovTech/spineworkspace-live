import { ProductDetail, type DetailFeature } from "@/components/product-detail";

/** Concise founder revision, 24 October 2026. */
export function WorkbenchPage() {
  return <ProductDetail {...{
  "path": "/platform/workbench",
  "sectionTitle": "A place for the whole decision.",
  "features": [
    {
      "title": "Views for your role",
      "body": "Focus on relevant work within your existing permissions.",
      "icon": "people"
    },
    {
      "title": "Canvas for working things out",
      "body": "Keep notes, evidence and proposals together.",
      "icon": "work"
    },
    {
      "title": "Your Twin, in context",
      "body": "Investigate the work without rebuilding the story in another chat.",
      "icon": "twin"
    },
    {
      "title": "Review and follow through",
      "body": "See pending decisions and outcomes that need attention.",
      "icon": "workflow"
    }
  ] as DetailFeature[],
  "next": {
    "heading": "See a workflow in the Workbench.",
    "label": "View the guided example",
    "href": "/demo"
  }
}} />;
}
