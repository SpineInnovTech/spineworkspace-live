// app/start/page.tsx
// Start page - redirects to login or onboarding based on auth state
// Client-side only for static export

"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function StartPage() {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/auth/login")
    } else {
      router.push("/dashboard")
    }
  }, [router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Starting IntegrateWise...</h1>
        <p className="text-muted-foreground">Redirecting you to the right place</p>
      </div>
    </div>
  )
}
