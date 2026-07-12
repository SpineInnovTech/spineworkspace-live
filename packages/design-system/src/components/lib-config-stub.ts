export interface ToolSelection {
  ai: string[]
  messaging: string[]
  payments: string[]
  data: string[]
  platform: string[]
}

export const TOOL_CATALOG: Record<keyof ToolSelection, any[]> = {
  ai: [],
  messaging: [],
  payments: [],
  data: [],
  platform: [],
}

export function getSelectedTools(): ToolSelection | null {
  return null
}

export function persistSelectedTools(selection: ToolSelection): void {
  // No-op stub
}
