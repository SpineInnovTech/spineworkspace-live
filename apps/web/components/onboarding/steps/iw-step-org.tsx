"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowRight, Building2 } from "lucide-react"

const ROLES = [
  { value: "owner", label: "Owner", desc: "Full administrative access" },
  { value: "admin", label: "Admin", desc: "Manage team and settings" },
  { value: "member", label: "Member", desc: "Standard workspace access" },
  { value: "viewer", label: "Viewer", desc: "Read-only access" },
]

interface Props {
  user: { name: string; email: string }
  org: { name: string; slug: string; role: string }
  onComplete: (org: { name: string; slug: string; role: string }) => void
}

export function IWStepOrg({ user, org, onComplete }: Props) {
  const [name, setName] = useState(org.name || `${user.name.split(" ")[0]}'s Organization`)
  const [role, setRole] = useState(org.role || "owner")
  const [submitting, setSubmitting] = useState(false)

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 800))
    setSubmitting(false)
    onComplete({ name: name.trim(), slug, role })
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#2563eb]/10 border border-[#2563eb]/20 flex items-center justify-center">
            <Building2 className="w-4 h-4 text-[#2563eb]" />
          </div>
          <span className="text-xs font-medium text-[#2563eb] uppercase tracking-wider">Organization</span>
        </div>
        <h1 className="text-2xl font-semibold text-white">Set up your organization</h1>
        <p className="text-[#71717a] text-sm leading-relaxed">
          Your organization is the unit of access, memory, and governance. Team members and workbenches are scoped to it.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-1.5">
          <Label htmlFor="org-name" className="text-xs text-[#a1a1aa] uppercase tracking-wider">
            Organization Name
          </Label>
          <Input
            id="org-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Acme Corp"
            required
            className="bg-[#111111] border-[#27272a] text-white placeholder:text-[#3f3f46] focus-visible:border-[#2563eb] focus-visible:ring-0 h-11"
          />
          {slug && (
            <p className="text-xs text-[#52525b]">
              Workspace slug: <code className="text-[#71717a]">integratewise.com/{slug}</code>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-[#a1a1aa] uppercase tracking-wider">Your Role</Label>
          <div className="grid grid-cols-2 gap-2">
            {ROLES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={[
                  "p-3 rounded-lg border text-left transition-all",
                  role === r.value
                    ? "border-[#2563eb] bg-[#2563eb]/10"
                    : "border-[#27272a] bg-[#111111] hover:border-[#3f3f46]",
                ].join(" ")}
              >
                <div className={["text-sm font-medium", role === r.value ? "text-white" : "text-[#a1a1aa]"].join(" ")}>
                  {r.label}
                </div>
                <div className="text-xs text-[#52525b] mt-0.5">{r.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <Button
          type="submit"
          disabled={!name.trim() || submitting}
          className="w-full h-11 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Creating organization...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Continue
              <ArrowRight className="w-4 h-4" />
            </span>
          )}
        </Button>
      </form>
    </div>
  )
}
