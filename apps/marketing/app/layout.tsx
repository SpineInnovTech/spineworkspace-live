import type { Metadata, Viewport } from "next";

import { GlassAmbientBackdrop } from "@/components/glass/liquid-glass";
import { RoutePageTransition } from "@/components/glass/page-transition";
import { marketingFontClassName } from "./fonts";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { SITE_LINKS } from "@/lib/site-links";

import "./globals.css";

const SOCIAL = MARKETING_POSITIONING.social;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_LINKS.product),
  alternates: { canonical: new URL(SITE_LINKS.product) },
  title: "SpineWorkspace — Humans Govern. AI Helps.",
  description: MARKETING_POSITIONING.summary,
  applicationName: SOCIAL.siteName,
  generator: MARKETING_POSITIONING.brand,
  icons: { icon: "/icon.svg" },
  openGraph: {
    type: "website",
    siteName: SOCIAL.siteName,
    title: SOCIAL.title,
    description: SOCIAL.description,
  },
  twitter: {
    card: "summary_large_image",
    title: SOCIAL.title,
    description: SOCIAL.description,
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#F6FAFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={marketingFontClassName}>
      <body className={`${marketingFontClassName} relative antialiased`}>
        <GlassAmbientBackdrop />
        <div className="relative z-10">
          <RoutePageTransition>{children}</RoutePageTransition>
        </div>
      </body>
    </html>
  );
}
