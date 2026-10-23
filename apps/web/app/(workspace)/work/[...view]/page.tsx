import { renderWorkViewPage } from "@/lib/workbench/work-view-page";
export default async function LegacyWorkPage({ params }: { params: Promise<{ view: string[] }> }) {
  return renderWorkViewPage({ params });
}
