'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import {
  type DepartmentSlug,
  type DepartmentDefinition,
  type WorkViewDefinition,
  getDepartmentBySubdomain,
  getDepartmentBySlug,
  DEPARTMENT_REGISTRY,
} from '@/lib/department-context'

interface DepartmentContextValue {
  department: DepartmentDefinition | null
  slug: DepartmentSlug | null
  workViews: WorkViewDefinition[]
  isDepartmentResolved: boolean
}

const DepartmentContext = createContext<DepartmentContextValue>({
  department: null,
  slug: null,
  workViews: [],
  isDepartmentResolved: false,
})

interface DepartmentProviderProps {
  children: ReactNode
  departmentSlug?: DepartmentSlug | null
}

export function DepartmentProvider({ children, departmentSlug }: DepartmentProviderProps) {
  const value = useMemo<DepartmentContextValue>(() => {
    if (!departmentSlug) {
      return { department: null, slug: null, workViews: [], isDepartmentResolved: false }
    }
    const department = getDepartmentBySlug(departmentSlug)
    return {
      department,
      slug: departmentSlug,
      workViews: department.workViews,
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
