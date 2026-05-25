"use client"

import { useState } from "react"
import Sidebar from "@/components/sidebar"
import AccountSuccessDashboard from "@/components/account-success/dashboard"
import BizOpsDashboard from "@/components/bizops/dashboard"

export type ActiveProduct = "account-success" | "bizops"

export default function Page() {
  const [activeProduct, setActiveProduct] = useState<ActiveProduct>("account-success")

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--paper)" }}>
      <Sidebar activeProduct={activeProduct} onProductChange={setActiveProduct} />
      <main className="flex-1 overflow-y-auto">
        {activeProduct === "account-success" ? (
          <AccountSuccessDashboard />
        ) : (
          <BizOpsDashboard />
        )}
      </main>
    </div>
  )
}
