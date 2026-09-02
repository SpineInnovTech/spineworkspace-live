import type React from "react";
import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import "./spine-theme.css";

import { Inter, Geist_Mono, Source_Serif_4 } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const _geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});
const _sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "SpineWorkspace — The Self-Organizing Workspace | IntegrateWise",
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
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  // Conditionally wrap with Clerk only when the key is present
  if (clerkKey) {
    const { ClerkProvider } = await import("@clerk/nextjs");
    const { PlatformProvider } = await import("@/lib/platform");

    return (
      <ClerkProvider publishableKey={clerkKey}>
        <PlatformProvider>
          <html lang="en" className={`${inter.variable} bg-background`}>
            <body className="font-sans antialiased">
              {children}
              <Toaster />
              <Analytics />
            </body>
          </html>
        </PlatformProvider>
      </ClerkProvider>
    );
  }

  // No Clerk key — render without auth wrappers so the UI is previewable
  return (
    <html lang="en" className={`${inter.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
