import type { Metadata, Viewport } from "next";
import { designSystemFontClassName } from "@spineworkspace/design-system/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpineWorkspace Portfolio",
  description: "SpineWorkspace portfolio surface",
  generator: "v0.dev",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F6F9" },
    { media: "(prefers-color-scheme: dark)", color: "#0F1115" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={designSystemFontClassName}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
