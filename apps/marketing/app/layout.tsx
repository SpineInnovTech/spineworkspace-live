import type { Metadata, Viewport } from "next";

import { marketingFontClassName } from "./fonts";

import "./globals.css";
import "./spine-theme.css";

export const metadata: Metadata = {
  title: "SpineWorkspace — The connected workspace for people and AI",
  description:
    "A connected workspace where people and their AI Twin work from the same governed business context — across the tools the company already uses.",
  generator: "SpineWorkspace",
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
