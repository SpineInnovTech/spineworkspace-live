import type React from "react"
import { Suspense } from "react"
import type { Metadata } from "next"
import { ClerkProvider } from "@clerk/nextjs"
import { StackProvider, StackTheme } from "@stackframe/stack"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { ThemeProvider } from "@/components/theme-provider"
import { RBACProvider } from "@/lib/rbac/context"
import { DepartmentProvider } from "@/lib/department/context"
import { stackServerApp } from "@/stack/server"
import "./globals.css"
import { Inter } from "next/font/google"

export const dynamic = "force-dynamic"

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: "IntegrateWise — One workspace. All your tools. AI-powered.",
  description:
    "Stop working in your tools. Start working on top of them. The AI-powered workspace that unifies all your business operations.",
  icons: {
    icon: [
      { url: "/logo-icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    shortcut: "/logo-icon.svg",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "IntegrateWise — One workspace. All your tools. AI-powered.",
    description: "Stop working in your tools. Start working on top of them.",
    type: "website",
    url: "https://app.integratewise.ai",
  },
}

const hasClerkKey = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
const hasStackKey = !!process.env.NEXT_PUBLIC_STACK_PROJECT_ID

function ConditionalClerkProvider({ children }: { children: React.ReactNode }) {
  if (hasClerkKey) {
    return <ClerkProvider>{children}</ClerkProvider>
  }
  return <>{children}</>
}

function ConditionalStackProvider({ children }: { children: React.ReactNode }) {
  if (!hasStackKey) return <>{children}</>
  return (
    <StackProvider app={stackServerApp}>
      <StackTheme>{children}</StackTheme>
    </StackProvider>
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ConditionalClerkProvider>
      <html lang="en" className={`${inter.variable} bg-background`} suppressHydrationWarning>
        <body className="font-sans antialiased">
          <ConditionalStackProvider>
            <Suspense>
              <ThemeProvider defaultTheme="system" storageKey="integratewise-theme">
                <RBACProvider defaultRole="member">
                  <DepartmentProvider defaultDepartment="personal">
                    {children}
                  </DepartmentProvider>
                </RBACProvider>
              </ThemeProvider>
            </Suspense>
          </ConditionalStackProvider>
          <Analytics />
          <SpeedInsights />
        </body>
      </html>
    </ConditionalClerkProvider>
  )
}
