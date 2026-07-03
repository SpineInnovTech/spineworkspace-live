import { AccountSuccessWorkbench } from "@/components/workbench/account-success-workbench"

export const metadata = {
  title: "Account Success Workbench | IntegrateWise",
  description: "Account Success workbench — Powered by Platform Provider, Gateway SDK, and Intelligence Overlay",
}

export const dynamic = "force-dynamic"

export default function WorkspacePage() {
  return <AccountSuccessWorkbench />
}
