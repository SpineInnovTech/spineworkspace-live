import type React from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://integratewise.ai"),
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/rss.xml" },
  },
  title: "IntegrateWise — The Self-Organizing Workspace",
  description:
    "The Self-Organizing Workspace — For Human and AI Collaborative Work over the Adaptive Spine empowered by One Auth Connectivity, Capability Fabric and Continuity Platform via Loop.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: "/icon.svg",
  },
  openGraph: {
    title: "IntegrateWise — The Self-Organizing Workspace",
    description:
      "For Human and AI Collaborative Work over the Adaptive Spine empowered by One Auth Connectivity, Capability Fabric and Continuity Platform via Loop.",
    siteName: "IntegrateWise",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "IntegrateWise — The Self-Organizing Workspace",
    description:
      "For Human and AI Collaborative Work over the Adaptive Spine empowered by One Auth Connectivity, Capability Fabric and Continuity Platform via Loop.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "IntegrateWise",
              url: "https://integratewise.ai",
              logo: "https://integratewise.ai/icon.svg",
              description:
                "The Self-Organizing Workspace — For Human and AI Collaborative Work over the Adaptive Spine empowered by One Auth Connectivity, Capability Fabric and Continuity Platform via Loop.",
              sameAs: [],
              contactPoint: [
                {
                  "@type": "ContactPoint",
                  email: "connect@integratewise.ai",
                  contactType: "sales",
                },
              ],
            }),
          }}
        />
      </head>
      <body className={`${inter.className} antialiased`} suppressHydrationWarning>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
