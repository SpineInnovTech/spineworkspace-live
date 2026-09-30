import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpineWorkspace Platform Console",
  description: "Internal control plane for operating SpineWorkspace services and infrastructure.",
};

// Operator surface, compact density (SPINE_DESIGN_LANGUAGE_V1 §5).
// Tokens are provided entirely by @spineworkspace/design-system/styles.css;
// this layout ships no token overrides of its own. `dark` selects the
// foundation's dark mode for the console projection.
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className="dark bg-[var(--iw-bg-primary)] text-[var(--iw-text-primary)] font-sans">
        {children}
      </body>
    </html>
  );
}
