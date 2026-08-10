import { AppShell } from '@/components/shell/app-shell'
import { ProfileProvider } from '@/lib/contexts/profile-context'

export default function ShellLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProfileProvider initialProfile="dev">
      <AppShell>{children}</AppShell>
    </ProfileProvider>
  )
}
