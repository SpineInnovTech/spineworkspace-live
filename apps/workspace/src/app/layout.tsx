import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { RBACProvider } from "@/lib/rbac/context"
import { DepartmentProvider } from "@/lib/department/context"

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
      { url: "/favicon.ico", sizes: "32x32" },
    ],
  },
  openGraph: {
    title: "IntegrateWise — One workspace. All your tools. AI-powered.",
    description: "Stop working in your tools. Start working on top of them.",
    type: "website",
    url: "https://app.integratewise.ai",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider defaultTheme="system" storageKey="integratewise-theme">
          <RBACProvider defaultRole="member">
            <DepartmentProvider defaultDepartment="personal">
              {children}
            </DepartmentProvider>
          </RBACProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
