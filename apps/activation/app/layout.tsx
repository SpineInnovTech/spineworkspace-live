import type { Metadata, Viewport } from "next";
import { designSystemFontClassName } from "@spineworkspace/design-system/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "One Access — Activation",
  description:
    "Universal tenant and workspace activation journey for the SpineWorkspace One Access Network.",
};

export const viewport: Viewport = {
  themeColor: "#0F1115",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark bg-background ${designSystemFontClassName}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
