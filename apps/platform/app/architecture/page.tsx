import MonorepoArchitecture from "@/components/MonorepoArchitecture";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Monorepo Architecture | SpineWorkspace Platform",
  description:
    "Complete mapping of the SpineWorkspace monorepo architecture, including all services, packages, and third-party integrations with CDN logos.",
};

export default function ArchitecturePage() {
  return (
    <main className="min-h-screen bg-background py-12">
      <MonorepoArchitecture />
    </main>
  );
}
