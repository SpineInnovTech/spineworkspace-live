'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import {
  type DepartmentSlug,
  type DepartmentDefinition,
  type WorkViewDefinition,
  getDepartmentBySlug,
  DEPARTMENT_REGISTRY,
  getDepartmentBySubdomain,
} from '@/lib/department-context'
import { getProjectionOrNull } from '@/lib/projection-registry/registry'
import type { ProjectionManifest } from '@/lib/projection-registry/types'

interface DepartmentContextValue {
  department: DepartmentDefinition | null
  slug: DepartmentSlug | null
  workViews: WorkViewDefinition[]
  manifest: ProjectionManifest | null
  isDepartmentResolved: boolean
}

const DepartmentContext = createContext<DepartmentContextValue>({
  department: null,
  slug: null,
  workViews: [],
  manifest: null,
  isDepartmentResolved: false,
})

interface DepartmentProviderProps {
  children: ReactNode
  departmentSlug?: DepartmentSlug | null
}

export function DepartmentProvider({ children, departmentSlug }: DepartmentProviderProps) {
  const value = useMemo<DepartmentContextValue>(() => {
    if (!departmentSlug) {
      return { department: null, slug: null, workViews: [], manifest: null, isDepartmentResolved: false }
    }
    const department = getDepartmentBySlug(departmentSlug)
    const manifest = getProjectionOrNull(departmentSlug)
    return {
      department,
      slug: departmentSlug,
      workViews: department.workViews,
      manifest,
      isDepartmentResolved: true,
    }
  }, [departmentSlug])

  return (
    <DepartmentContext.Provider value={value}>
      {children}
    </DepartmentContext.Provider>
  )
}

export function useDepartment() {
  return useContext(DepartmentContext)
}

export { DEPARTMENT_REGISTRY, getDepartmentBySubdomain }
