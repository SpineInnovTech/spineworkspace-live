import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { ClerkProvider } from "@clerk/nextjs"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "IntegrateWise — One Operational Workspace",
    template: "%s | IntegrateWise",
  },
  description:
    "The AI-powered operational workspace that unifies your business systems into one adaptive experience. One login, one workspace, every department.",
  keywords: ["operational workspace", "AI platform", "business intelligence", "workflow automation"],
  openGraph: {
    type: "website",
    siteName: "IntegrateWise",
    title: "IntegrateWise — One Operational Workspace",
    description: "The AI-powered operational workspace for modern teams.",
  },
  icons: {
    icon: [
      { url: "/icon-light-32x32.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark-32x32.png", media: "(prefers-color-scheme: dark)" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#224a32" },
    { media: "(prefers-color-scheme: dark)", color: "#224a32" },
  ],
  width: "device-width",
  initialScale: 1,
  userScalable: true,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" className="bg-background" suppressHydrationWarning>
        <body className={`${inter.variable} font-sans antialiased`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  )
}
