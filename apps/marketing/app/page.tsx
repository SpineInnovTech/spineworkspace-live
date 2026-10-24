import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import { Metadata } from "next";
import { headers } from "next/headers";

import { LensAuthDoor } from "@/components/lens-auth-door";
import { ProductFrame } from "@/components/product-frame";
import { ProductHome } from "@/components/product-home";
import { marketingFontClassName } from "./fonts";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { getLensFromHost } from "@/lib/workspace-lenses";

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

export default async function Home() {
  const host = (await headers()).get("host") ?? "";
  const lens = getLensFromHost(host);

  if (lens) {
    return <LensAuthDoor lens={lens} fontClassName={marketingFontClassName} />;
  }

  return (
    <ProductFrame>
      <ProductHome />
    </ProductFrame>
  );
}
