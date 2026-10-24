import { ProductDetail, type DetailFeature } from "@/components/product-detail";

/** Concise founder revision, 24 October 2026. */
export function PlatformOverviewPage() {
  return <ProductDetail {...{
  "path": "/platform",
  "sectionTitle": "How the pieces fit.",
  "features": [
    {
      "title": "Fabric",
      "body": "Bring records and evidence into shared business context.",
      "icon": "context",
      "href": "/platform/fabric"
    },
    {
      "title": "Workbench",
      "body": "Work in views matched to your responsibilities.",
      "icon": "work",
      "href": "/platform/workbench"
    },
    {
      "title": "Twin",
      "body": "Prepare summaries, questions and proposals with AI.",
      "icon": "twin",
      "href": "/platform/twin"
    },
    {
      "title": "Human review",
      "body": "Keep decisions and approvals with the responsible person.",
      "icon": "people"
    },
    {
      "title": "Runtime",
      "body": "Check authority, govern actions and track the result.",
      "icon": "control",
      "href": "/platform/runtime"
    },
    {
      "title": "Spine Network",
      "body": "Continue permitted work across compatible environments.",
      "icon": "connection",
      "href": "/platform/spine-network"
    }
  ] as DetailFeature[],
  "next": {
    "heading": "See the pieces work together.",
    "label": "See how it works",
    "href": "/how-it-works"
  }
}} />;
}
