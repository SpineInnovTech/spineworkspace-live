import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Spine Workspace — Sign in", robots: { index: false, follow: false } };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "ui-sans-serif, system-ui", margin: 0, minHeight: "100vh", background: "#F4F7FC", color: "#0B1533" }}>
        {children}
      </body>
    </html>
  );
}
