import { Metadata } from "next";
import { PlatformSecurityContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Security — IntegrateWise Platform",
  description:
    "Enterprise-grade security architecture for the Adaptive Spine — encryption, access control, and audit trails.",
  alternates: { canonical: "/platform/security" },
  openGraph: {
    title: "Security — IntegrateWise Platform",
    description:
      "Enterprise-grade security architecture for the Adaptive Spine — encryption, access control, and audit trails.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function PlatformSecurityPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://www.spineworkspace.com" },
          { name: "Platform", url: "https://www.spineworkspace.com/platform" },
          { name: "Security", url: "https://www.spineworkspace.com/platform/security" },
        ]}
      />
      <PlatformSecurityContent />
    </>
  );
}
