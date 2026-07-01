import type React from "react"
import { Suspense } from "react"
import type { Metadata } from "next"
import { StackProvider, StackTheme } from "@stackframe/stack"
import { stackServerApp } from "@/stack/server"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { ThemeProvider } from "@/components/theme-provider"
import { RBACProvider } from "@/lib/rbac/context"
import { DepartmentProvider } from "@/lib/department/context"
import { PlatformProvider } from "@/lib/bootstrap"
import "./globals.css"
import { Inter } from "next/font/google"

export const dynamic = "force-dynamic"

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-sans",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} bg-background`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <StackProvider app={stackServerApp}>
          <StackTheme>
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
          </StackTheme>
        </StackProvider>
      </body>
    </html>
  )
}
