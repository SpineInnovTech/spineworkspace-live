import type React from "react"
import { Suspense } from "react"
import type { Metadata } from "next"
import { AuthProvider } from "@descope/nextjs-sdk"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { ThemeProvider } from "@/components/theme-provider"
import { RBACProvider } from "@/lib/rbac/context"
import { DepartmentProvider } from "@/lib/department/context"
import { PlatformProvider } from "@/lib/bootstrap"
import { isDescopeConfigured } from "@/lib/env"
import "./globals.css"
import { Inter } from "next/font/google"

export const dynamic = "force-dynamic"

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-sans",
})

const descopeProjectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID
const hasDescopeConfig = descopeProjectId && descopeProjectId.trim() !== ""

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const content = (
    <PlatformProvider>
      <Suspense>
        <ThemeProvider defaultTheme="system" storageKey="integratewise-theme">
          <RBACProvider defaultRole="member">
            <DepartmentProvider defaultDepartment="personal">
              {children}
            </DepartmentProvider>
          </RBACProvider>
        </ThemeProvider>
      </Suspense>
      <Analytics />
      <SpeedInsights />
    </PlatformProvider>
  )

  return (
    <html lang="en" className={`${inter.variable} bg-background`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        {hasDescopeConfig ? (
          <AuthProvider projectId={descopeProjectId}>
            {content}
          </AuthProvider>
        ) : (
          content
        )}
      </body>
    </html>
  )
}
