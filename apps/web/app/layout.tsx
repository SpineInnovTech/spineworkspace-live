import type React from "react";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Toaster } from "@/components/ui/sonner";
import { DescopeAuthProvider } from "@/components/providers/descope-auth-provider";
import "./globals.css";

import { Inter, Fraunces, Atkinson_Hyperlegible } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const body = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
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

// Applies the saved iw-theme preference before first paint so a chosen
// light/dark/system appearance survives reloads without a flash.
const THEME_BOOTSTRAP = `(function(){try{var c=localStorage.getItem("iw-theme")||"system";var d=c==="dark"||(c==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})();`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  // Conditionally wrap with Clerk only when the key is present (legacy path —
  // Descope is the canonical identity authority via DescopeAuthProvider).
  if (clerkKey) {
    const { ClerkProvider } = await import("@clerk/nextjs");
    const { PlatformProvider } = await import("@/lib/platform");

  
// Applies the saved iw-theme preference before first paint so a chosen
// light/dark/system appearance survives reloads without a flash.
const THEME_BOOTSTRAP = `(function(){try{var c=localStorage.getItem("iw-theme")||"system";var d=c==="dark"||(c==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})();`;

  return (
      <ClerkProvider publishableKey={clerkKey}>
        <PlatformProvider>
          <html
        lang="en"
        className={`${inter.variable} ${display.variable} ${body.variable} bg-background`}
        suppressHydrationWarning
      >
            <Script id="iw-theme-bootstrap" strategy="beforeInteractive">{THEME_BOOTSTRAP}</Script>
            <body className="font-sans antialiased">
              <DescopeAuthProvider>{children}</DescopeAuthProvider>
              <Toaster />
            </body>
          </html>
        </PlatformProvider>
      </ClerkProvider>
    );
  }

  // Canonical path: Descope identity context around every surface. When the
  // project id is unset the provider degrades to passthrough (preview mode).
  return (
    <html
        lang="en"
        className={`${inter.variable} ${display.variable} ${body.variable} bg-background`}
        suppressHydrationWarning
      >
      <Script id="iw-theme-bootstrap" strategy="beforeInteractive">{THEME_BOOTSTRAP}</Script>
      <body className="font-sans antialiased">
        <DescopeAuthProvider>{children}</DescopeAuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
