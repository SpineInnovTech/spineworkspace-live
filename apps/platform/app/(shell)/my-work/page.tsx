import {
  PageHeader,
  Panel,
  WorkItem as WorkItemView,
  WorkList,
  type WorkState,
} from "@spineworkspace/design-system";
import { myWork, type WorkItem as WorkItemData } from "@/lib/data";

export const metadata = {
  title: "My Work — SpineWorkspace Platform",
};

const states: Record<WorkItemData["status"], WorkState> = {
  "in-progress": "in-progress",
  blocked: "blocked",
  review: "in-review",
  done: "done",
};

function WorkCard({ item }: { item: WorkItemData }) {
  return (
    <WorkItemView
      title={item.title}
      state={states[item.status]}
      allocation={item.owner === "Twin" ? "twin" : "human"}
      due={item.due}
    >
      <span className="font-mono">{item.projection}</span>
    </WorkItemView>
  );
}

export default function MyWorkPage() {
  const active = myWork.filter((item) => item.status !== "done");
  const done = myWork.filter((item) => item.status === "done");

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Workspace"
        title="My Work"
        description="Your active items across all projections, with explicit human and Twin allocation."
      />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 lg:px-6">
        <Panel title={`Active work · ${active.length}`} description="Twin proposes; accountable owners decide.">
          <WorkList>
            {active.map((item) => (
              <WorkCard key={item.id} item={item} />
            ))}
          </WorkList>
        </Panel>

        {done.length > 0 ? (
          <Panel title={`Completed · ${done.length}`}>
            <WorkList className="opacity-70">
              {done.map((item) => (
                <WorkCard key={item.id} item={item} />
              ))}
            </WorkList>
          </Panel>
        ) : null}
      </div>
    </div>
  );
}
