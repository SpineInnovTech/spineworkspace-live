import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { designSystemFontClassName } from "@spineworkspace/design-system/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpineWorkspace Platform Console",
  description: "Internal control plane for operating SpineWorkspace services and infrastructure.",
};

export const viewport: Viewport = {
  themeColor: "#0F1115",
};

// Operator surface, compact density (SPINE_DESIGN_LANGUAGE_V1 §5).
// Tokens and fonts are provided entirely by @spineworkspace/design-system;
// this layout ships no token overrides of its own. `dark` selects the
// foundation's dark mode for the console projection.
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`dark ${designSystemFontClassName}`}>
      <body className="dark bg-background text-foreground font-sans">{children}</body>
    </html>
  );
}
