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
}

export const viewport: Viewport = {
  themeColor: "#16a34a",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" className="bg-background font-sans" suppressHydrationWarning>
        <body className={`${inter.variable} antialiased`}>{children}</body>
      </html>
    </ClerkProvider>
  )
}
