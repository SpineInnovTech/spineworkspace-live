import { redirect } from "next/navigation"
import { AppShell } from "@/components/app-shell"

export const dynamic = "force-dynamic"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Only enforce Clerk auth when the publishable key is present
  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    const { auth } = await import("@clerk/nextjs/server")
    const { userId } = await auth()
    if (!userId) {
      redirect("/sign-in")
    }
  }

  return (
    <AppShell>
      {children}
    </AppShell>
  )
}
