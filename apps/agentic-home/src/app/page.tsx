import { Banner, Button, PageHeader, Panel } from "@spineworkspace/design-system/primitives";

import { workbenchHref } from "@/lib/app-origins";
import { AGENTIC_HOME_SURFACES } from "@/lib/surfaces";

/**
 * Agentic Home is established as its own application before its surfaces move
 * here. This page shows no workspace data and claims no connection: Twin still
 * runs in the Human Workbench, and the page says so.
 */
export default function AgenticHomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-6 py-16">
      <PageHeader
        title="Agentic Home"
        description="The agentic workspace for Twin, agents, tools, skills, workflows and memory, powered by Spine's governed business context."
      />
      <Banner variant="info" title="Not open yet">
        Agentic Home has no signed-in surfaces yet. Twin runs in the Human Workbench until its home moves here.
      </Banner>
      <Panel title="What moves here">
        <ul className="list-disc space-y-1 pl-5 text-sm leading-6">
          {AGENTIC_HOME_SURFACES.map((surface) => (
            <li key={surface}>{surface}</li>
          ))}
        </ul>
      </Panel>
      <Button asChild className="self-start">
        <a href={workbenchHref("/workspace/twin")}>Open Twin in the Workbench</a>
      </Button>
    </main>
  );
}
