export const metadata = {
  title: 'Settings — IntegrateWise Platform',
}

const sections = [
  {
    title: 'Organization',
    desc: 'Workspace name, members, and roles.',
  },
  {
    title: 'Agent policies',
    desc: 'Risk thresholds, auto-approval rules, and Fortress Spine boundaries.',
  },
  {
    title: 'API & MCP keys',
    desc: 'Credentials for the gateway, Omni Router, and MCP server.',
  },
]

export default function SettingsPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Platform configuration and governance.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {sections.map((section) => (
          <div
            key={section.title}
            className="rounded-lg border border-border bg-card p-4"
          >
            <h2 className="text-sm font-medium">{section.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {section.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
