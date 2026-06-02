import type { Metadata } from "next"
import { Inter, Roboto_Mono } from "next/font/google"
import "./globals.css"
import { AppSidebar } from "@/components/shell/app-sidebar"
import { TopHeader } from "@/components/shell/top-header"
import { TwinPanel } from "@/components/shell/twin-panel"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-roboto-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "IntegrateWise — Workday OS",
  description: "AI-native business operating system. 5-surface progressive workday, Twin and Triage Bot powered.",
  themeColor: "#FAF8F5",
}

export const viewport = {
  themeColor: "#FAF8F5",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${robotoMono.variable} bg-[#FAF8F5]`}
    >
      <body className="font-sans antialiased text-[#1A3A2A] h-screen overflow-hidden">
        <div className="flex h-full">
          {/* Left sidebar */}
          <AppSidebar />

          {/* Main content column */}
          <div className="flex flex-col flex-1 min-w-0 h-full">
            <TopHeader />
            <main className="flex-1 overflow-y-auto bg-[#FAF8F5]">
              {children}
            </main>
          </div>

          {/* Persistent Twin + Triage Bot panel */}
          <TwinPanel />
        </div>
      </body>
    </html>
  )
}
