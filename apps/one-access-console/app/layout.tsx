import type { Metadata, Viewport } from "next";
import { designSystemFontClassName } from "@spineworkspace/one-access-ui/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "One Access — Connector Workspace",
  description:
    "Universal marketplace, connections, discovery, capabilities, hosts, grants, publications, and activity for the SpineWorkspace One Access Network.",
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
