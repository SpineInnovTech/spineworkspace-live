import type React from "react"
import type { Metadata } from "next"
import { DemoSidebar } from "@/components/demo/demo-sidebar"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Demo Dashboard | IntegrateWise OS",
  description: "Preview the Adaptive Human Workbench — 8 department views, one Spine.",
}

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <DemoSidebar />
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Demo banner */}
        <div className="flex items-center justify-between border-b border-border bg-primary/5 px-4 py-2 shrink-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            <span className="text-xs font-medium text-foreground">
              Demo Mode — all data is illustrative
            </span>
          </div>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to site
          </Link>
        </div>
        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
