import { ScreenCatalogBrowser } from "@/components/screen-catalog/screen-catalog-browser";

export const metadata = {
  title: "Screen catalog — SpineWorkspace Platform",
  description: "Browse the Spine Intelligence Platform screen registry (S001–S400).",
};

export default function ScreenCatalogPage() {
  return <ScreenCatalogBrowser />;
}