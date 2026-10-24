import { ProductDetail, type DetailFeature } from "@/components/product-detail";

/** Concise founder revision, 24 October 2026. */
export function FabricPage() {
  return <ProductDetail {...{
  "path": "/platform/fabric",
  "sectionTitle": "Context that carries forward.",
  "features": [
    {
      "title": "Connected records",
      "body": "Relate customer goals, commitments and the work behind them.",
      "icon": "context"
    },
    {
      "title": "Evidence in view",
      "body": "See sources, gaps and conflicting information before deciding.",
      "icon": "evidence"
    },
    {
      "title": "Scoped knowledge",
      "body": "Keep personal and shared knowledge within permitted boundaries.",
      "icon": "control"
    },
    {
      "title": "A lasting checkpoint",
      "body": "Carry accepted decisions and observed outcomes into the next step.",
      "icon": "continuity"
    }
  ] as DetailFeature[],
  "next": {
    "heading": "Put that context to work.",
    "label": "Explore Workbench",
    "href": "/platform/workbench"
  }
}} />;
}
