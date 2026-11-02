import type { Metadata, Viewport } from "next";
import { designSystemFontClassName } from "@spineworkspace/design-system/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpineWorkspace Platform",
  description:
    "AI-native integration platform. Workspace, agents, connectors, and marketplace — human approves, AI proposes.",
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
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
