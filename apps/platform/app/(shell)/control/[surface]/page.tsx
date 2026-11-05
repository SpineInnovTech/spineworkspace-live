import { OperatorOnlyNotice } from "@/components/board/operator-only-notice";

/**
 * Control surfaces are operator surfaces. See the admin layout for the
 * rationale: a customer session carries no operator identity, so the Board
 * denies rather than guessing.
 */
export default async function ControlSurfacePage({
  params,
}: {
  params: Promise<{ surface: string }>;
}) {
  const { surface } = await params;
  return <OperatorOnlyNotice surface={`The "${surface}" control surface`} />;
}
