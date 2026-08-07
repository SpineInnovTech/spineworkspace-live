import type { ReactNode } from 'react'
import { headers } from 'next/headers'
import { IAAppShell } from '@/components/shell/ia-app-shell'
import { DepartmentProvider } from '@/components/providers/department-provider'
import type { DepartmentSlug } from '@/lib/department-context'

interface WorkbenchLayoutProps {
  children: ReactNode
}

export const metadata = {
  title: {
    template: '%s | IntegrateWise Workbench',
    default: 'IntegrateWise Workbench',
  },
  description: 'Unified workbench — subdomain-routed department workspace',
}

export default async function WorkbenchLayout({ children }: WorkbenchLayoutProps) {
  const headersList = await headers()
  const departmentSlug = (headersList.get('x-department') as DepartmentSlug) || null

  return (
    <DepartmentProvider departmentSlug={departmentSlug}>
      <IAAppShell>{children}</IAAppShell>
    </DepartmentProvider>
  )
}
