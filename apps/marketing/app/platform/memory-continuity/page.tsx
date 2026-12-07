import { PlatformCapabilityPage } from "@/components/pages/platform-capability-page";
import { platformPageMetadata } from "@/lib/public-platform-pages";

export const metadata = platformPageMetadata("memory-continuity");

export default function Page() {
  return <PlatformCapabilityPage slug="memory-continuity" />;
}
