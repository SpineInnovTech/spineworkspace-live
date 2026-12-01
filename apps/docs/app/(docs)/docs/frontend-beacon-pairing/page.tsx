import type { Metadata } from "next";

import pairingProfile from "../../../../../../contracts/frontend-pairing/pairing-profile.v1.json";
import { getPairingProfileSteps, GATEWAY_PUBLIC_BASE } from "@/lib/platform-contract";

export const metadata: Metadata = {
  title: "Frontend Beacon Pairing — Spine Docs",
  description: pairingProfile.description,
};

function stepDetail(step: ReturnType<typeof getPairingProfileSteps>[number]): string {
  if (step.operations?.length) {
    const op = step.operations[0];
    return `${op.method} ${op.path}. Credential: ${step.credential}. ${step.grantsAccess ? "Grants access." : "This call grants no access."}`;
  }
  if (step.id === "one-auth") {
    const served = pairingProfile.steps
      .find((s) => s.id === "one-auth")
      ?.handoffModes?.find((m) => m.status === "served");
    return served?.description ?? "One Auth issues the session handoff.";
  }
  if (step.id === "manifest") {
    return "The frontend server composes the manifest from published operations. The field list stays in connection-manifest.schema.json.";
  }
  return step.name;
}

export default function FrontendBeaconPairingPage() {
  const steps = getPairingProfileSteps();

  return (
    <article className="mx-auto max-w-3xl px-6 py-10 text-slate-700">
      <p className="text-[13px] text-slate-400">Developer Guides / Frontend Beacon Pairing</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0B1B3A]">Frontend Beacon Pairing</h1>
      <p className="mt-3 text-base text-slate-600">{pairingProfile.description}</p>
      <p className="mt-3 text-[13px] text-slate-500">
        Profile <span className="font-mono">{pairingProfile.id}</span> version {pairingProfile.version}.
        Live discovery is{" "}
        <span className="font-mono">
          GET {GATEWAY_PUBLIC_BASE}/api/v1/platform
        </span>
        .
      </p>

      <h2 className="mb-3 mt-9 text-xl font-semibold text-[#0B1B3A]">Handshake steps</h2>
      <ol className="grid gap-2 sm:grid-cols-5">
        {steps.map((step) => (
          <li
            key={step.id}
            className={`rounded-md border p-2.5 text-[13px] ${step.id === "manifest" ? "border-sky-200 bg-sky-50" : "border-slate-200"}`}
          >
            <span className="font-semibold text-[#1D4ED8]">{step.order}</span>
            <p className="mt-0.5 font-medium text-[#0B1B3A]">{step.name}</p>
          </li>
        ))}
      </ol>

      <h2 className="mb-3 mt-9 text-xl font-semibold text-[#0B1B3A]">What each stage does</h2>
      <ul className="space-y-3">
        {steps.map((step) => (
          <li key={step.id} className="rounded-lg border border-slate-200 p-4">
            <p className="font-medium text-[#0B1B3A]">
              {step.order}. {step.name}
            </p>
            <p className="mt-1 text-[14px]">{stepDetail(step)}</p>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-[13px] text-slate-500">
        Signing in to an AI host is not a Spine session. External MCP hosts follow their own authorization
        contract. They are not forced through this frontend handshake.
      </p>
    </article>
  );
}