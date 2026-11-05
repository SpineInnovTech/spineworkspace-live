import { VersionDetail } from "@/components/board/version-detail";

export const metadata = {
  title: "Configuration version — SpineWorkspace Platform",
};

export default async function ConfigurationVersionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VersionDetail versionId={id} />;
}
