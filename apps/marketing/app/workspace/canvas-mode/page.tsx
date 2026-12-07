import { PublicWorkspacePage } from "@/components/pages/public-workspace-pages";
import { publicWorkspaceMetadata } from "@/lib/public-workspace-pages";

export const metadata = publicWorkspaceMetadata("/workspace/canvas-mode");
export default function Page() {
  return <PublicWorkspacePage path="/workspace/canvas-mode" />;
}
