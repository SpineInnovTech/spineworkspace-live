"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function StartCSPage() {
  const router = useRouter()

  useEffect(() => {
    // Store lens hint in localStorage for client-side access
    localStorage.setItem("lens_hint", "cs")
    router.push("/onboarding")
  }, [router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Starting CS Lens...</h1>
        <p className="text-muted-foreground">Redirecting to onboarding</p>
      </div>
    </div>
  )
}
