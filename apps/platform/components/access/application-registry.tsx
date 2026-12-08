import Link from "next/link";
import { Banner, Button, Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { AccessTable, formatAccessTime } from "./access-data";

export type ApplicationRegistration = {
  id: string;
  name: string;
  composition: string | null;
  environment: string | null;
  contractVersion: string | null;
  registration: "registered" | "pending review" | "revoked";
  repository: string | null;
  host: string | null;
  version: string | null;
  sessionPurpose: string | null;
  entitlement: "granted" | "not granted" | "unresolved";
  lifecycle:
    | "registered"
    | "configured"
    | "built"
    | "deployed"
    | "domain bound"
    | "runtime verified"
    | null;
  lastSeenAt: string | null;
  // Owner decision also accounts for whether this client is a switchable destination in this session.
  switcherEligibility: "eligible" | "ineligible" | "unresolved";
};

/** Frontend read model, not a served API. An adapter must validate owner provenance and match
 * tenant, workspace and principal to the verified session before returning `ready`.
 * A deployment catalogue, host consent or Billing feature list cannot populate this result.
 */
export type ApplicationRegistryRead =
  | { state: "ready"; applications: readonly ApplicationRegistration[] }
  | { state: "unbound" | "denied" | "unavailable" };

/** Unbound registration intent. Scope comes from One Access, not the input. A governed owner
 * write must return a durable reference and be confirmed by an authorized registry readback.
 */
export type ApplicationRegistrationBinding = {
  state: "unbound";
  input: Pick<
    ApplicationRegistration,
    "name" | "composition" | "host" | "environment" | "contractVersion" | "sessionPurpose"
  >;
  requiredReadback: { applicationId: string; revision: string; auditReference: string };
};

function ApplicationDetails({ application }: { application?: ApplicationRegistration }) {
  const facts = [
    ["Host", application?.host],
    ["Version", application?.version],
    ["Session purpose", application?.sessionPurpose],
    ["Entitlement", application?.entitlement],
    ["Lifecycle", application?.lifecycle],
    ["Repository", application?.repository],
    ["Last seen", application?.lastSeenAt ? formatAccessTime(application.lastSeenAt) : null],
  ];

  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {facts.map(([label, value]) => (
        <div key={label} className="min-w-0 text-sm leading-6">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="break-words font-medium">{value ?? "Not reported"}</dd>
        </div>
      ))}
    </dl>
  );
}

const registryStatus = {
  unbound: "No authorized application registry is connected to this page.",
  denied: "Your current session cannot read the application registry.",
  unavailable: "The application registry could not be read. Try again later.",
} as const;

export function ApplicationRegistry({ registry }: { registry: ApplicationRegistryRead }) {
  const applications = registry.state === "ready" ? registry.applications : null;
  const eligible = applications?.filter(
    (app) =>
      app.registration === "registered" &&
      app.entitlement === "granted" &&
      app.switcherEligibility === "eligible"
  );

  return (
    <ConsolePage
      route="/organization/application-registry"
      title="Application Registry"
      description="Review Platform client registration and preview the applications your session is entitled to switch to."
      binding="contract"
      actions={
        <Button type="button" disabled aria-describedby="application-registration-status">
          Register Application
        </Button>
      }
    >
      <div data-uxpilot-frame="PLT-APP-001" className="grid grid-cols-1 gap-4">
        <Panel
          title="Registered clients"
          description="Client composition, registration status, environment and pairing contract."
        >
          {registry.state === "ready" ? (
            <AccessTable
              headers={[
                "Application",
                "Composition",
                "Registration",
                "Environment",
                "Contract",
                "Entitlement",
              ]}
              rows={registry.applications.map((app) => ({
                id: app.id,
                cells: [
                  app.name,
                  app.composition ?? "Not reported",
                  app.registration,
                  app.environment ?? "Not reported",
                  app.contractVersion ?? "Not reported",
                  app.entitlement,
                ],
              }))}
              empty="The authorized registry returned no client records."
            />
          ) : (
            <Banner title={registryStatus[registry.state]}>
              Deployment targets and host connections are not registration records.
            </Banner>
          )}
        </Panel>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel
            title="Application Details"
            description="Fields reported by the application registry, not inferred from the current session."
          >
            {applications?.length ? (
              <div className="grid gap-2">
                {applications.map((app) => (
                  <details key={app.id} className="rounded-md border border-border p-3">
                    <summary className="cursor-pointer break-words text-sm font-medium leading-6">
                      {app.name}
                    </summary>
                    <div className="pt-3">
                      <ApplicationDetails application={app} />
                    </div>
                  </details>
                ))}
              </div>
            ) : (
              <ApplicationDetails />
            )}
          </Panel>

          <Panel
            title="Application switcher preview"
            description="Only registered, entitled clients confirmed as switchable for the current session appear here. This preview does not launch an app."
          >
            {eligible?.length ? (
              <ul aria-label="Eligible applications" className="grid gap-2">
                {eligible.map((app) => (
                  <li
                    key={app.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3 text-sm"
                  >
                    <span className="min-w-0 break-words font-medium">{app.name}</span>
                    <PlatformBadge variant="success">Entitled</PlatformBadge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">
                {eligible
                  ? "No eligible destinations were confirmed by the registry."
                  : "Preview unavailable until registration and session eligibility can be verified."}
              </p>
            )}
          </Panel>
        </div>

        <Panel title="Registration rules">
          <p className="text-sm leading-6 text-muted-foreground">
            Registration does not grant access. One Access and entitlements determine eligibility.
            Human Workbench remains a separate application.
          </p>
          <p
            id="application-registration-status"
            className="mt-2 text-sm leading-6 text-muted-foreground"
          >
            Registration is unavailable here until an authorized write and readback are connected.
          </p>
          <Link
            href="/admin/entitlements"
            prefetch={false}
            className="mt-2 inline-block text-sm font-medium text-link underline-offset-4 hover:underline"
          >
            View Billing entitlements
          </Link>
        </Panel>
      </div>
    </ConsolePage>
  );
}
