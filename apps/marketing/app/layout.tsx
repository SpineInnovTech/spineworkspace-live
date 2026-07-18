import type React from "react"
import type { Metadata } from "next"
import localFont from "next/font/local"
import "./globals.css"

import { FirebaseAnalytics } from "@/components/firebase-analytics"

// Self-hosted (not next/font/google) so the build never depends on a live
// fetch to Google's font CDN — that fetch was observed to fail under
// concurrent build load, breaking CI non-deterministically.
const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://integratewise.ai"),
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/rss.xml" },
  },
  title: "IntegrateWise — Stop being the human API between your apps.",
  description:
    "One workspace. Every customer. Every tool. AI proposes, you approve.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: "/icon.svg",
  },
  openGraph: {
    title: "IntegrateWise — Stop being the human API between your apps.",
    description:
      "One workspace. Every customer. Every tool. AI proposes, you approve.",
    siteName: "IntegrateWise",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "IntegrateWise — Stop being the human API between your apps.",
    description:
      "One workspace. Every customer. Every tool. AI proposes, you approve.",
    images: ["/og.png"],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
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
        <FirebaseAnalytics />
      </body>
    </html>
  )
}
