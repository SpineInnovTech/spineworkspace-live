import { notFound } from "next/navigation";
import { PLATFORM_FEATURES } from "@/lib/product-features";
import { renderProductFeature } from "../../_components/product-feature";
export default async function FeaturePage({ params }: { params: Promise<{ feature: string[] }> }) {
 const { feature } = await params;
 const entry = PLATFORM_FEATURES.find((item) => item.path === `/platform/connected-ecosystem/${feature.join("/")}`);
 if (!entry) notFound();
 return renderProductFeature(entry);
}
