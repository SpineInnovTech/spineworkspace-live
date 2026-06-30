"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowRight, Shield, CheckCircle2 } from "lucide-react"

interface Props {
  user: { name: string; email: string }
  onComplete: (user: { name: string; email: string }) => void
}

export function IWStepIdentity({ user, onComplete }: Props) {
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    setSubmitting(true)
    // Simulate Stack Auth session confirmation
    await new Promise((r) => setTimeout(r, 600))
    setSubmitting(false)
    onComplete({ name: name.trim(), email: email.trim() })
  }

  const isReady = user.email && user.name

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#2563eb]/10 border border-[#2563eb]/20 flex items-center justify-center">
            <Shield className="w-4 h-4 text-[#2563eb]" />
          </div>
          <span className="text-xs font-medium text-[#2563eb] uppercase tracking-wider">L7 Identity</span>
        </div>
        <h1 className="text-2xl font-semibold text-white">Confirm your identity</h1>
        <p className="text-[#71717a] text-sm leading-relaxed">
          Stack Auth has authenticated your session. Confirm your details to establish your identity in the IntegrateWise platform.
        </p>
      </div>

      {isReady && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-[#10b981]/10 border border-[#10b981]/20">
          <CheckCircle2 className="w-4 h-4 text-[#10b981] shrink-0" />
          <span className="text-xs text-[#10b981]">Authenticated via Stack Auth</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-xs text-[#a1a1aa] uppercase tracking-wider">
            Full Name
          </Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            required
            className="bg-[#111111] border-[#27272a] text-white placeholder:text-[#3f3f46] focus-visible:border-[#2563eb] focus-visible:ring-0 h-11"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs text-[#a1a1aa] uppercase tracking-wider">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            required
            className="bg-[#111111] border-[#27272a] text-white placeholder:text-[#3f3f46] focus-visible:border-[#2563eb] focus-visible:ring-0 h-11"
          />
        </div>

        <Button
          type="submit"
          disabled={!name.trim() || !email.trim() || submitting}
          className="w-full h-11 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium transition-colors"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Confirming identity...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Continue
              <ArrowRight className="w-4 h-4" />
            </span>
          )}
        </Button>
      </form>

      <p className="text-xs text-[#3f3f46] text-center">
        Your identity is governed by Stack Auth — authentication, session, and access are managed at L7.
      </p>
    </div>
  )
}
