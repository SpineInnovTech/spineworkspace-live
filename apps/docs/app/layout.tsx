import type React from "react";
import type { Metadata, Viewport } from "next";
import { designSystemFontClassName } from "@spineworkspace/design-system/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpineWorkspace Docs",
  description: "Blog, resources, changelog, architecture",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F6F9" },
    { media: "(prefers-color-scheme: dark)", color: "#0F1115" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`bg-background ${designSystemFontClassName}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
