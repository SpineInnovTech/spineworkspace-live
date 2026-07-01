export interface EcosystemSection {
  id: string
  label: string
  basePath: string
  showSidebar: boolean
}

export interface EcosystemNavItem {
  label: string
  href: string
  icon?: string
}

export interface EcosystemShellContext {
  activeSection: string
  setActiveSection: (section: string) => void
}
