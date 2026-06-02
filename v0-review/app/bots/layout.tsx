import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Twin & Triage Bot — IntegrateWise",
  description: "AI-native bot interface for reasoning and triage",
}

export default function BotsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased text-[#1A3A2A] bg-[#FAF8F5]">
        {children}
      </body>
    </html>
  )
}
