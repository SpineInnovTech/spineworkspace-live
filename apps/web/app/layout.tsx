import type React from "react";
import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { ClerkAuthProvider } from "@/components/providers/clerk-auth-provider";
import { PlatformProvider } from "@/lib/platform";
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

export default async function RootLayout({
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
        <ClerkAuthProvider>
          <PlatformProvider>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
              {children}
              <Toaster />
            </ThemeProvider>
          </PlatformProvider>
        </ClerkAuthProvider>
      </body>
    </html>
  );
}
