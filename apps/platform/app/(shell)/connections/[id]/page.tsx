import { ConnectionDetail } from "@/components/board/connection-detail";

export const metadata = {
  title: "Connection — SpineWorkspace Platform",
};

export default async function ConnectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ConnectionDetail connectionId={id} />;
}
