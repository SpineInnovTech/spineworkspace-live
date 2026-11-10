import type React from "react";
import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { NeonAuthProvider } from "@/components/providers/descope-auth-provider";
import "./globals.css";

import localFont from "next/font/local";

const inter = localFont({
  src: "../../../packages/design-system/fonts/inter/InterVariable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});
const display = localFont({
  src: "../../../packages/design-system/fonts/fraunces/FrauncesVariable.ttf",
  weight: "100 900",
  adjustFontFallback: "Times New Roman",
  display: "swap",
  variable: "--font-display",
});
const body = localFont({
  src: [
    {
      path: "../../../packages/design-system/fonts/atkinsonhyperlegible/AtkinsonHyperlegible-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../../packages/design-system/fonts/atkinsonhyperlegible/AtkinsonHyperlegible-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "SpineWorkspace — The Self-Organizing Workspace | SpineWorkspace",
  description:
    "SpineWorkspace assembles the exact context, data, and governed actions you need based on your role, your domain, and what is happening right now. Not a dashboard. A compiled projection of work.",
  generator: "v0.app",
  icons: {
    icon: "/favicon.jpg",
    shortcut: "/favicon.jpg",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "SpineWorkspace — The Self-Organizing Workspace",
    description:
      "One spine. Every operation. Governed. SpineWorkspace assembles the exact context, data, and governed actions you need based on your role, your domain, and what is happening right now.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a2e" },
  ],
  width: "device-width",
  initialScale: 1,
};

/**
 * Neon Auth is the sole product login authority (ADR-2026-11-03-01). The
 * Clerk-backed branch this layout used to carry is gone; NeonAuthProvider
 * wraps every surface, and it is a passthrough when
 * NEXT_PUBLIC_NEON_AUTH_URL is unset so login fails closed instead of
 * crashing the app shell.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${display.variable} ${body.variable} bg-background`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <NeonAuthProvider>{children}</NeonAuthProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
