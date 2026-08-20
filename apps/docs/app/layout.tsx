import type React from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Spine Docs — Documentation & Resources | IntegrateWise",
  description:
    "Documentation, changelog, blog, case studies, and community resources for Spine Workspace — the self-organizing workspace.",
  keywords: [
    "documentation",
    "changelog",
    "blog",
    "resources",
    "Spine Workspace",
    "API",
    "case studies",
    "community",
  ],
  openGraph: {
    title: "Spine Docs — Documentation & Resources",
    description: "Complete documentation and resources for Spine Workspace",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Spine Docs",
    description: "Documentation, changelog, blog, and resources for Spine Workspace",
  },
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#0b0a09",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen bg-[#0b0a09] text-[#f5efe6] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
