import MonorepoArchitecture from "@/components/MonorepoArchitecture";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Monorepo Architecture | SpineWorkspace Platform",
  description:
    "Complete mapping of the SpineWorkspace monorepo architecture, including all services, packages, and third-party integrations with CDN logos.",
};

export default function ArchitecturePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <MonorepoArchitecture />
    </main>
  );
}
