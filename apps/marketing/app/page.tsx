import { Metadata } from "next";
import { headers } from "next/headers";

import { LensAuthDoor } from "@/components/lens-auth-door";
import { ProductFrame } from "@/components/product-frame";
import { ProductHome } from "@/components/product-home";
import { marketingFontClassName } from "./fonts";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { getLensFromHost } from "@/lib/workspace-lenses";

export const metadata: Metadata = {
  title: `${MARKETING_POSITIONING.productName} — ${MARKETING_POSITIONING.category}`,
  description: MARKETING_POSITIONING.summary,
  openGraph: {
    title: `${MARKETING_POSITIONING.productName} — ${MARKETING_POSITIONING.category}`,
    description: MARKETING_POSITIONING.summary,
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
