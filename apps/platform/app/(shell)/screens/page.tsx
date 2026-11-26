import { ScreenCatalogBrowser } from "@/components/screen-catalog/screen-catalog-browser";

export const metadata = {
  title: "Screen catalog — SpineWorkspace Platform",
  description: "Browse the Spine Intelligence Platform screen registry (S001–S400).",
};

export default async function ScreenCatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const initialQuery = typeof query.q === "string" ? query.q : "";
  return <ScreenCatalogBrowser initialQuery={initialQuery} />;
}