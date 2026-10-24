"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { workProfileFromMetadata, type WorkProfile } from "@spineworkspace/workbench-config";
import { Button } from "@/components/ui/button";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";
import { workspaceEntryPath } from "@/lib/auth/session-identity";
import { Loader2, ArrowRight } from "lucide-react";
import { ConnectStep } from "./connect-step";
import { HostEstatePanel } from "@/components/projections/host-estate-panel";

/** Domain is selected before sign-in. Onboarding only offers connections. */
export function DiscoverOnboarding({ nextPath, entryDomain }: { nextPath?: string | null; entryDomain?: string | null }) {
  const router = useRouter();
  const next = workspaceEntryPath(nextPath);
  const signInPath = `/login?next=${encodeURIComponent(next)}`;
  const choosePath = `/choose-domain?next=${encodeURIComponent(next)}`;
  const [profile, setProfile] = useState<WorkProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const loadProfile = useCallback(async () => {
    setLoading(true); setWorkspaceError(null);
    try {
      let response = await fetch("/api/onboarding/start-workspace", { cache: "no-store" });
      if (response.status === 401) { router.replace(signInPath); return; }
      if (!response.ok) throw new Error("membership_unavailable");
      let data = await response.json() as { workProfile?: WorkProfile };
      let saved = workProfileFromMetadata({ work_profile: data.workProfile });
      if (!saved) {
        if (!entryDomain) { setWorkspaceError("Choose a work domain before continuing."); return; }
        // Only the server derives presentation defaults from permitted options.
        response = await fetch("/api/onboarding/start-workspace", {
          method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ entryDomain }),
        });
        if (response.status === 401) { router.replace(signInPath); return; }
        if (response.status === 403) { setWorkspaceError("This account cannot open this work domain. Choose another domain or sign in with an authorized account."); return; }
        if (!response.ok) throw new Error("profile_unavailable");
        data = await response.json() as { workProfile?: WorkProfile };
        saved = workProfileFromMetadata({ work_profile: data.workProfile });
      }
      if (!saved) throw new Error("profile_not_confirmed");
      setProfile(saved);
    } catch { setWorkspaceError("We couldn't prepare your workspace. Retry or return to sign in."); }
    finally { setLoading(false); }
  }, [entryDomain, router, signInPath]);
  useEffect(() => { void loadProfile(); }, [loadProfile]);
  const enterWorkspace = () => {
    if (!profile) return;
    router.replace(next); router.refresh();
  };
  return <main className="min-h-screen bg-[var(--iw-bg-hero,#EAF4FF)]">
    <div className="mx-auto max-w-3xl space-y-8 px-5 py-12 sm:px-8">
      <PlatformBrandLink />
      <div className="space-y-6 rounded-2xl border border-border bg-background p-6 shadow-sm sm:p-8">
        <header className="space-y-2"><h1 className="text-2xl font-bold">Connect your AI host</h1><p className="text-sm text-muted-foreground">Bring the AI host you already use into your workspace. You can also continue now and connect it later.</p></header>
        {loading ? <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Preparing your workspace…</p> : null}
        {workspaceError ? <div role="alert" className="space-y-3"><p className="text-sm text-destructive">{workspaceError}</p><Button variant="outline" onClick={() => void loadProfile()}>Retry workspace</Button><a className="ml-3 text-sm underline" href={signInPath}>Sign in</a></div> : null}
        {profile ? <>
          {connectionError ? <p role="alert" className="text-sm text-destructive">{connectionError}</p> : null}
          <HostEstatePanel />
          <a href="/platform/connected-ecosystem/hosts#connect-host" className="inline-block rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-secondary">Host connection options</a>
          <details className="space-y-4 rounded-lg border border-border p-4"><summary className="cursor-pointer text-sm font-medium">Connect other tools</summary><div className="pt-4"><ConnectStep onError={setConnectionError} onComplete={enterWorkspace} showContinue={false} /></div></details>
          <Button onClick={enterWorkspace} className="gap-2">Continue to workspace<ArrowRight className="size-4" /></Button>
        </> : null}
        <a className="inline-block text-sm text-muted-foreground underline" href={choosePath}>Choose another domain</a>
      </div>
    </div>
  </main>;
}
