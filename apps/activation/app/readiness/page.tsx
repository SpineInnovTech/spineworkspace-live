import { PageHeader } from "@spineworkspace/design-system";
import { ActivationShell } from "../../components/activation-shell";
import { ReadinessPanel } from "../../components/readiness-data";

export default function ReadinessPage() {
  return (
    <ActivationShell>
      <PageHeader
        title="Activation readiness"
        description="Deep-linkable readiness status for this workspace activation."
      />
      <div className="px-4 py-6 lg:px-6">
        <div className="max-w-2xl">
          <ReadinessPanel />
        </div>
      </div>
    </ActivationShell>
  );
}
