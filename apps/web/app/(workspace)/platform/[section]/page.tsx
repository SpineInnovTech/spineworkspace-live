import { notFound } from "next/navigation";
import { PLATFORM_FEATURES } from "@/lib/product-features";
import { renderProductFeature } from "../_components/product-feature";
export default async function PlatformFeaturePage({ params }: { params: Promise<{ section: string }> }) {
 const { section } = await params;
 const feature = PLATFORM_FEATURES.find((item) => item.path === `/platform/${section}`);
 if (!feature) notFound();
 return renderProductFeature(feature);
}
