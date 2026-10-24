import { ProductDetail, type DetailFeature } from "@/components/product-detail";

/** Concise founder revision, 24 October 2026. */
export function SpineNetworkPage() {
  return <ProductDetail {...{
  "path": "/platform/spine-network",
  "sectionTitle": "One connection. Clear boundaries.",
  "features": [
    {
      "title": "Connect your AI host",
      "body": "Authorize Spine Network from an environment you already use.",
      "icon": "connection"
    },
    {
      "title": "Share permitted context",
      "body": "Carry work references, decisions and checkpoints within scope.",
      "icon": "context"
    },
    {
      "title": "Keep each side in control",
      "body": "Host permissions and workspace authority both apply.",
      "icon": "control"
    }
  ] as DetailFeature[],
  "next": {
    "heading": "Connect the right environment.",
    "label": "Discuss your connections",
    "href": "/contact?topic=connections"
  },
  "note": {
    "title": "Capabilities stay with their owner",
    "body": "A host exposes only supported, authorized tools and context. Model and tool access are confirmed separately.",
    "href": "/connections",
    "label": "Explore connections"
  }
}} />;
}
