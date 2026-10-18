import type { Metadata, Viewport } from "next";

import { marketingFontClassName } from "./fonts";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { SITE_LINKS } from "@/lib/site-links";

import "./globals.css";
import "./spine-theme.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_LINKS.product),
  // A URL instance lets Next resolve each page's pathname on the product origin.
  alternates: { canonical: new URL(SITE_LINKS.product) },
  title: `${MARKETING_POSITIONING.productName} — ${MARKETING_POSITIONING.category}`,
  description: MARKETING_POSITIONING.summary,
  generator: MARKETING_POSITIONING.productName,
  icons: { icon: "/icon.svg" },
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
