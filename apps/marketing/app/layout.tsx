import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata, Viewport } from "next";

import { marketingFontClassName } from "./fonts";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { SITE_LINKS } from "@/lib/site-links";

import "./globals.css";
import "./spine-theme.css";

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
    images: SPINE_OPEN_GRAPH_IMAGES,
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
  themeColor: "#F3F6F9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={marketingFontClassName}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
