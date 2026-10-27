import { renderWorkViewPage } from "@/lib/workbench/work-view-page";

interface WorkViewPageProps {
  params: Promise<{ view: string[] }>;
}

export default async function WorkViewPage({ params }: WorkViewPageProps) {
  return renderWorkViewPage({ params });
}
