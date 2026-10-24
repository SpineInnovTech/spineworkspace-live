import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import { Metadata } from "next";

import { ProductFrame } from "@/components/product-frame";
import { ProductHome } from "@/components/product-home";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export const metadata: Metadata = {
  title: "SpineWorkspace — Humans Govern. AI Helps.",
  description: MARKETING_POSITIONING.summary,
  alternates: { canonical: "/" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: MARKETING_POSITIONING.social.title,
    description: MARKETING_POSITIONING.social.description,
    url: "/",
  },
};

export default function Home() {
  return (
    <ProductFrame>
      <ProductHome />
    </ProductFrame>
  );
}
