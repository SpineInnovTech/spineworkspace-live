"use client"

import { useState, useEffect } from "react"
import { Check } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@integratewise/ui"
import { Button } from "@integratewise/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@integratewise/ui"
import { Checkbox } from "@integratewise/ui"
import { Badge } from "@integratewise/ui"
import { getSelectedTools, persistSelectedTools, TOOL_CATALOG } from "@/lib/config"
import type { ToolSelection } from "@/lib/config"
import { useToast } from "@/hooks/use-toast"

export function OnboardingWizard() {
  return null;
}
