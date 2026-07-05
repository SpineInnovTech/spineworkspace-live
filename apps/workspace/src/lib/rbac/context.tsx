"use client"

import { createContext, useContext } from "react"

interface RBACContextType {
  role: string
}

const RBACContext = createContext<RBACContextType>({ role: "member" })

export function RBACProvider({ children, defaultRole = "member" }: { children: React.ReactNode; defaultRole?: string }) {
  return <RBACContext.Provider value={{ role: defaultRole }}>{children}</RBACContext.Provider>
}

export const useRBAC = () => useContext(RBACContext)
