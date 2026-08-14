import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BookOfRecordsContent } from "./content";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Book of Records | SpineWorkspace",
  description:
    "Episodes, Decisions, Commitments, Learnings, Facts — every organizational memory in one governed system.",
  alternates: { canonical: "/solutions/book-of-records" },
  openGraph: {
    title: "Book of Records | SpineWorkspace",
    description:
      "Episodes, Decisions, Commitments, Learnings, Facts — every organizational memory in one governed system.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SpineWorkspace" }],
  },
};

export default function BookOfRecordsPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://spineworkspace.ai" },
          { name: "Solutions", url: "https://spineworkspace.ai/solutions" },
          { name: "Book of Records", url: "https://spineworkspace.ai/solutions/book-of-records" },
        ]}
      />
      <Header />
      <main id="main">
        <BookOfRecordsContent />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
