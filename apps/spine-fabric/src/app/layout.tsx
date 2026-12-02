import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const inter = localFont({
  src: "../../../../packages/design-system/fonts/inter/InterVariable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});

const plexMono = localFont({
  src: [
    { path: "../../../../packages/design-system/fonts/ibmplexmono/IBMPlexMono-Regular.ttf", weight: "400", style: "normal" },
    { path: "../../../../packages/design-system/fonts/ibmplexmono/IBMPlexMono-Medium.ttf", weight: "500", style: "normal" },
  ],
  display: "swap",
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  title: "Spine Fabric | SpineWorkspace",
  description: "Business context, data, knowledge, memory and continuity, maintained on Spine's governed backend.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#032D60",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${plexMono.variable}`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">{children}</body>
    </html>
  );
}
