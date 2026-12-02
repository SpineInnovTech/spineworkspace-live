import { AgenticFrame } from "@/components/agentic-frame";

/** No models contract is published on this app. Do not relabel capabilities as models. */
export default function ModelsPage() {
  return (
    <AgenticFrame title="Models & Routing" contract="No models route on this application">
      <p className="rounded-md border border-slate-200 bg-slate-100 px-3 py-2 text-slate-700">
        Not configured. Agentic Home does not have a models or routing API. No provider cards or spend figures are shown.
      </p>
    </AgenticFrame>
  );
}
