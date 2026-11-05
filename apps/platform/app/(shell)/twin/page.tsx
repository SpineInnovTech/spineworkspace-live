import { TwinWorkbench } from "@/components/twin/twin-workbench";

export const metadata = {
  title: "Twin Workbench — SpineWorkspace Platform",
};

export default async function TwinPage({
  searchParams,
}: {
  searchParams: Promise<{ entity?: string }>;
}) {
  const { entity } = await searchParams;
  return <TwinWorkbench entityRef={entity} />;
}
