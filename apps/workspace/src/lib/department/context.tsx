"use client"

import { createContext, useContext } from "react"

interface DepartmentContextType {
  department: string
}

const DepartmentContext = createContext<DepartmentContextType>({ department: "personal" })

export function DepartmentProvider({ children, defaultDepartment = "personal" }: { children: React.ReactNode; defaultDepartment?: string }) {
  return <DepartmentContext.Provider value={{ department: defaultDepartment }}>{children}</DepartmentContext.Provider>
}

export const useDepartment = () => useContext(DepartmentContext)
