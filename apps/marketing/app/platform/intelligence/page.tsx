import { PlatformCapabilityPage } from "@/components/pages/platform-capability-page";
import { platformPageMetadata } from "@/lib/public-platform-pages";

export const metadata = platformPageMetadata("intelligence");

export default function Page() {
  return <PlatformCapabilityPage slug="intelligence" />;
}
