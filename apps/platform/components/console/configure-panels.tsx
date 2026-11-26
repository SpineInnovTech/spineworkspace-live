"use client";

import Link from "next/link";
import { useState } from "react";
import type { CanonicalObjectRegistration } from "@spineworkspace/spine-schema";
import {
  Banner,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  Button,
  consoleFieldLabelClass,
  Label,
  Panel,
  StatusPill,
} from "@spineworkspace/design-system/primitives";
import type {
  CompiledPolicyCatalogue,
  RouteCatalogue,
  WorkspaceSchemaEvidence,
} from "@/lib/configure-evidence";
import { EvidenceStatus, Metric, RefreshEvidence, useConsoleEvidence } from "./evidence-client";
import { consoleFactMonoClass, consoleFactValueClass, consoleRecordClass, consoleRecordTitleClass, ConsoleInput, ConsoleSelect } from "./console-fields";

function Search({
  id,
  value,
  onChange,
  label,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div className="max-w-md flex-1 space-y-1">
      <Label htmlFor={id}>{label}</Label>
      <ConsoleInput
        id={id}
        className="mt-0"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search…"
      />
    </div>
  );
}

function Tags({ values, empty = "None declared" }: { values: readonly string[]; empty?: string }) {
  return values.length ? (
    <div className="flex flex-wrap gap-1.5">
      {values.map((value) => (
        <span key={value} className="rounded-md border border-border px-2 py-1 text-xs break-all">
          {value}
        </span>
      ))}
    </div>
  ) : (
    <p className="text-sm leading-6 text-muted-foreground">{empty}</p>
  );
}

function WorkspaceSchema({ scope }: { scope: string }) {
  const read = useConsoleEvidence<WorkspaceSchemaEvidence>(scope, "workspace-schema");
  const data = read.error ? undefined : read.data;
  return (
    <Panel
      title="Current workspace schema"
      description="Read from the schema owner for your selected tenant and workspace."
    >
      <div className="mb-3 flex justify-end">
        <RefreshEvidence refresh={() => void read.mutate()} pending={read.isValidating} />
      </div>
      <EvidenceStatus error={read.error} loading={read.isLoading} />
      {data?.state === "absent" ? (
        <p className="text-sm leading-6 text-muted-foreground">
          No validated schema version is recorded for this workspace. The canonical definitions
          below remain available to inspect.
        </p>
      ) : null}
      {data?.state === "present" ? (
        <div className="space-y-4">
          {data.label ? (
            <Banner variant="info" title="Labeled fixture">
              {data.label}. This record is a local sample, not a live schema-service readback.
            </Banner>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <h3 className={consoleRecordTitleClass}>Version {data.record.version}</h3>
            <StatusPill tone="neutral">validated</StatusPill>
            <span className="text-sm leading-6 text-muted-foreground">{data.record.createdAt}</span>
          </div>
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className={consoleFieldLabelClass}>Workspace</dt>
              <dd className={consoleFactMonoClass}>{data.record.workspaceId}</dd>
            </div>
            <div>
              <dt className={consoleFieldLabelClass}>Content hash</dt>
              <dd className={consoleFactMonoClass}>{data.record.contentHash}</dd>
            </div>
          </dl>
          <div>
            <h4 className={`mb-2 ${consoleRecordTitleClass}`}>Entity types</h4>
            <Tags values={data.record.schema.entityTypes} />
          </div>
          <div>
            <h4 className={`mb-2 ${consoleRecordTitleClass}`}>Domains</h4>
            <Tags values={data.record.schema.domains} />
          </div>
          <div>
            <h4 className={`mb-2 ${consoleRecordTitleClass}`}>Capability references</h4>
            <Tags values={data.record.schema.capabilities} />
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            Validation records the schema version. Connection activation and runtime readiness are
            verified separately.
          </p>
        </div>
      ) : null}
    </Panel>
  );
}

export function SchemasPanel({
  scope,
  catalogue,
}: {
  scope: string;
  catalogue: CanonicalObjectRegistration[];
}) {
  const [search, setSearch] = useState("");
  const [domain, setDomain] = useState("");
  const [selection, setSelection] = useState(catalogue[0]?.object_type ?? "");
  const domains = [...new Set(catalogue.map((item) => item.primary_domain))].sort();
  const filtered = catalogue.filter(
    (item) =>
      (!domain || item.primary_domain === domain) &&
      `${item.object_type} ${item.description} ${item.kind} ${item.fields.map((field) => field.name).join(" ")}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );
  const selected = filtered.find((item) => item.object_type === selection) ?? filtered[0];
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Metric
          label="Canonical objects"
          value={catalogue.length}
          detail="Definitions in the shared Spine schema package"
        />
        <Metric
          label="Business domains"
          value={domains.length}
          detail="Domain ownership declared by the catalogue"
        />
        <Metric
          label="Declared fields"
          value={catalogue.reduce((total, item) => total + item.fields.length, 0)}
          detail="Field definitions across the object catalogue"
        />
      </div>
      <WorkspaceSchema scope={scope} />
      <Panel
        title="Canonical schema catalogue"
        description="Browse the shared definitions used to describe business context. These definitions do not prove a tenant migration or activation."
      >
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <Search
            id="schema-search"
            label="Find an object or field"
            value={search}
            onChange={setSearch}
          />
          <div className="space-y-1">
            <Label htmlFor="schema-domain">Domain</Label>
            <ConsoleSelect
              id="schema-domain"
              className="mt-0 w-auto min-w-48"
              value={domain}
              onChange={(event) => setDomain(event.target.value)}
            >
              <option value="">All domains</option>
              {domains.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </ConsoleSelect>
          </div>
        </div>
        <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav
            aria-label="Canonical objects"
            className="max-h-[640px] space-y-1 overflow-y-auto rounded-lg border border-border bg-card p-2"
          >
            {filtered.map((item) => (
              <button
                key={item.object_type}
                type="button"
                aria-pressed={selected?.object_type === item.object_type}
                onClick={() => setSelection(item.object_type)}
                className={`w-full rounded-md px-3 py-2.5 text-left ${selected?.object_type === item.object_type ? "bg-primary/10 text-primary" : "hover:bg-accent"}`}
              >
                <span className={`block ${consoleRecordTitleClass}`}>{item.object_type}</span>
                <span className="text-sm leading-6 text-muted-foreground">
                  {item.kind} · {item.fields.length} fields
                </span>
              </button>
            ))}
            {!filtered.length ? (
              <p className="p-3 text-sm leading-6 text-muted-foreground">No definitions match this search.</p>
            ) : null}
          </nav>
          {selected ? (
            <article className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className={consoleRecordTitleClass}>{selected.object_type}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {selected.primary_domain} · {selected.kind}
                  </p>
                </div>
                <StatusPill tone="neutral">canonical definition</StatusPill>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">{selected.description}</p>
              <div className="overflow-hidden rounded-lg border border-border bg-card">
                <CoreTable>
                  <CoreTableHeader className="bg-muted/50">
                    <CoreTableRow>
                      {["Field", "Type", "Required", "Meaning"].map((title) => (
                        <CoreTableHead scope="col" key={title}>
                          {title}
                        </CoreTableHead>
                      ))}
                    </CoreTableRow>
                  </CoreTableHeader>
                  <CoreTableBody>
                    {selected.fields.map((field) => (
                      <CoreTableRow key={field.name}>
                        <CoreTableCell className="font-mono text-sm leading-6">{field.name}</CoreTableCell>
                        <CoreTableCell>
                          {field.type}
                          {field.unit ? ` (${field.unit})` : ""}
                        </CoreTableCell>
                        <CoreTableCell>{field.required ? "Yes" : "No"}</CoreTableCell>
                        <CoreTableCell>
                          {field.description}
                          {field.enum_values?.length ? (
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                              Values: {field.enum_values.join(", ")}
                            </p>
                          ) : null}
                        </CoreTableCell>
                      </CoreTableRow>
                    ))}
                  </CoreTableBody>
                </CoreTable>
              </div>
              {selected.lifecycle_stages?.length ? (
                <div>
                  <h4 className={`mb-2 ${consoleRecordTitleClass}`}>Lifecycle</h4>
                  <Tags values={selected.lifecycle_stages} />
                </div>
              ) : null}
              <details className={consoleRecordClass}>
                <summary className={`cursor-pointer ${consoleRecordTitleClass}`}>
                  Relationships and decision context
                </summary>
                <div className="mt-3 space-y-4">
                  <ul className="space-y-2 text-sm leading-6">
                    {selected.relationships.map((relation, index) => (
                      <li key={index}>
                        <strong>{relation.target_object}</strong> ·{" "}
                        {relation.relationship_type.replaceAll("_", " ")}
                        <p className="text-muted-foreground">{relation.description}</p>
                        {relation.fk_field ? (
                          <code className="font-mono text-sm leading-6">{relation.fk_field}</code>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <div>
                    <h4 className={`mb-2 ${consoleRecordTitleClass}`}>Related KPIs</h4>
                    <Tags values={selected.related_kpis} />
                  </div>
                  <div>
                    <h4 className={`mb-2 ${consoleRecordTitleClass}`}>Related signals</h4>
                    <Tags values={selected.related_signals} />
                  </div>
                </div>
              </details>
            </article>
          ) : null}
        </div>
      </Panel>
    </div>
  );
}

export function RoutesPanel({ scope }: { scope: string }) {
  const read = useConsoleEvidence<RouteCatalogue>(scope, "route-catalogue");
  const [search, setSearch] = useState("");
  const [service, setService] = useState("");
  const data = read.error ? undefined : read.data;
  const services = [...new Set(data?.operations.map((item) => item.service) ?? [])].sort();
  const routes =
    data?.operations.filter(
      (item) =>
        (!service || item.service === service) &&
        `${item.method} ${item.path} ${item.summary} ${item.owner}`
          .toLowerCase()
          .includes(search.toLowerCase())
    ) ?? [];
  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <RefreshEvidence refresh={() => void read.mutate()} pending={read.isValidating} />
      </div>
      <EvidenceStatus error={read.error} loading={read.isLoading} />
      <Banner variant="info" title="Published API contracts">
        Inspect how clients reach the platform, which identity they require, and how results are
        read back. A listed contract is not a live health check or permission to invoke it.
      </Banner>
      <Panel
        title="API routes"
        description={
          data
            ? `${data.operations.length} operations · ${data.contractVersion}`
            : "Read from the Gateway's published route catalogue."
        }
      >
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <Search
            id="route-search"
            label="Find a route or action"
            value={search}
            onChange={setSearch}
          />
          <div className="space-y-1">
            <Label htmlFor="route-service">Service</Label>
            <ConsoleSelect
              id="route-service"
              className="mt-0 w-auto min-w-48"
              value={service}
              onChange={(event) => setService(event.target.value)}
            >
              <option value="">All services</option>
              {services.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </ConsoleSelect>
          </div>
        </div>
        <div className="space-y-2">
          {routes.map((route) => (
            <details key={route.id} className={consoleRecordClass}>
              <summary className="cursor-pointer">
                <span className="mr-3 inline-block min-w-14 text-sm font-semibold leading-6 text-primary">
                  {route.method}
                </span>
                <code className="break-all text-sm leading-6">{route.path}</code>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{route.summary}</p>
              </summary>
              <div className="mt-4 space-y-4 border-t border-border pt-4">
                {route.description ? (
                  <p className="text-sm leading-6">{route.description}</p>
                ) : null}
                <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ["Owner", route.owner],
                    ["Audience", route.audience],
                    ["Authentication", route.authentication],
                    ["Tenant scoped", route.tenantScoped ? "Yes" : "No"],
                    ["Approval", route.approval ?? "Not declared"],
                    ["Side effects", route.sideEffects],
                    ["Stability", route.stability],
                    ["Behavior", route.behavior],
                    ["SDK method", route.sdk ?? "Not declared"],
                  ].map(([title, value]) => (
                    <div key={title}>
                      <dt className={consoleFieldLabelClass}>{title}</dt>
                      <dd className={consoleFactValueClass}>{value}</dd>
                    </div>
                  ))}
                </dl>
                {route.permissions.length ? (
                  <div>
                    <h4 className={`mb-2 ${consoleRecordTitleClass}`}>Required permissions</h4>
                    <Tags values={route.permissions} />
                  </div>
                ) : null}
                <div className="rounded-md border border-border bg-muted p-3 text-sm leading-6">
                  <p>
                    Documented response: <strong>{route.success.status}</strong> ·{" "}
                    {route.success.schema}
                  </p>
                  <p className="mt-1 break-all">Readback: {route.readback || "Not declared"}</p>
                  {route.errors.length ? (
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      Errors:{" "}
                      {route.errors.map((error) => `${error.status} ${error.code}`).join(" · ")}
                    </p>
                  ) : null}
                </div>
              </div>
            </details>
          ))}
        </div>
        {data && !routes.length ? (
          <p className="text-sm leading-6 text-muted-foreground">No route contracts match this search.</p>
        ) : null}
        {!data && !read.isLoading ? (
          <p className="text-sm leading-6 text-muted-foreground">
            The route catalogue has not been confirmed for this environment. Refresh to request it
            again.
          </p>
        ) : null}
      </Panel>
    </div>
  );
}

export interface ProviderClassification {
  provider: string;
  object: string;
  classification: string;
}
export function MappingsPanel({ rows }: { rows: ProviderClassification[] }) {
  const [search, setSearch] = useState("");
  const [provider, setProvider] = useState("");
  const providers = [...new Set(rows.map((row) => row.provider))].sort();
  const filtered = rows.filter(
    (row) =>
      (!provider || row.provider === provider) &&
      `${row.provider} ${row.object} ${row.classification}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Metric
          label="Providers"
          value={providers.length}
          detail="Providers with explicitly registered object classifications"
        />
        <Metric
          label="Object definitions"
          value={rows.length}
          detail="Known provider object names in the connector registry"
        />
        <Metric
          label="Object classes"
          value={new Set(rows.map((row) => row.classification)).size}
          detail="Classification groups used when resolving mappings"
        />
      </div>
      <Banner variant="info" title="Provider object definitions">
        These entries identify the kind of data each provider object represents. They do not prove
        an installed connection, a field mapping, or an active sync.
      </Banner>
      <Panel
        title="Provider object classifications"
        description="Read from the shared connector registry. Only explicit registrations are listed; fallback classifications are not presented as configured mappings."
      >
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <Search
            id="mapping-search"
            label="Find an object or classification"
            value={search}
            onChange={setSearch}
          />
          <div className="space-y-1">
            <Label htmlFor="mapping-provider">Provider</Label>
            <ConsoleSelect
              id="mapping-provider"
              className="mt-0 w-auto min-w-48"
              value={provider}
              onChange={(event) => setProvider(event.target.value)}
            >
              <option value="">All providers</option>
              {providers.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </ConsoleSelect>
          </div>
        </div>
        <div className="overflow-hidden rounded-lg border border-border">
          <CoreTable>
            <CoreTableHeader className="bg-muted/50">
              <CoreTableRow>
                {["Provider", "Provider object", "Classification", "Source state"].map((title) => (
                  <CoreTableHead scope="col" key={title}>
                    {title}
                  </CoreTableHead>
                ))}
              </CoreTableRow>
            </CoreTableHeader>
            <CoreTableBody>
              {filtered.map((row) => (
                <CoreTableRow key={`${row.provider}:${row.object}`}>
                  <CoreTableCell>{row.provider}</CoreTableCell>
                  <CoreTableCell className="font-mono text-sm leading-6">{row.object}</CoreTableCell>
                  <CoreTableCell>{row.classification.replaceAll("_", " ").toLowerCase()}</CoreTableCell>
                  <CoreTableCell>
                    <StatusPill tone="neutral">definition</StatusPill>
                  </CoreTableCell>
                </CoreTableRow>
              ))}
            </CoreTableBody>
          </CoreTable>
        </div>
        {!filtered.length ? (
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            No classifications match this search.
          </p>
        ) : null}
      </Panel>
      <Panel
        title="Workspace field mappings"
        description="Field mapping versions have a separate governed lifecycle."
      >
        <p className="text-sm leading-6 text-muted-foreground">
          An active field mapping must identify its provider and canonical fields, transformations,
          identity keys, source precedence, conflict policy, version, and sample verification. This
          Console has no authorized owner read for those workspace records yet; the definitions
          above do not stand in for them.
        </p>
        <Button asChild variant="link" className="mt-3 h-auto px-0">
          <Link href="/configure/schemas">Inspect canonical target fields</Link>
        </Button>
      </Panel>
    </div>
  );
}

export function PoliciesPanel({ model }: { model: CompiledPolicyCatalogue }) {
  if (model.state !== "ready")
    return (
      <Panel title="Compiled policy definitions">
        <p className="text-sm leading-6 text-muted-foreground">
          No readable compiled policy catalogue is available for this environment.
        </p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Available compiled lanes: {model.availableLanes.join(", ") || "none"}
        </p>
      </Panel>
    );
  const policies = model.policies;
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Metric
          label="Compiled policies"
          value={policies.length}
          detail="Policy definitions included in this configuration artifact"
        />
        <Metric
          label="Configuration lane"
          value={model.lane}
          detail="The lane selected by this Console deployment"
        />
        <Metric
          label="Compiler"
          value={model.compilerVersion}
          detail="Version recorded in the artifact provenance"
        />
      </div>
      <Banner variant="info" title="Definitions, not execution grants">
        This catalogue shows which policy definitions were compiled. It does not establish the
        permissions effective for your workspace or authorize an action. Govern evaluates execution
        authority for the selected Work and action.
      </Banner>
      <Panel
        title="Policy catalogue"
        description="Source: the compiled Configuration Fabric artifact bundled with this Console."
      >
        <div className="grid gap-3 lg:grid-cols-2">
          {policies.map((policy) => {
            return (
              <article key={policy.id} className={`${consoleRecordClass} space-y-4`}>
                <div className="flex items-start justify-between gap-2">
                  <h3 className={consoleRecordTitleClass}>{policy.id}</h3>
                  <StatusPill tone="neutral">compiled definition</StatusPill>
                </div>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                  <div>
                    <dt className={consoleFieldLabelClass}>Version</dt>
                    <dd className={consoleFactValueClass}>{policy.version ?? "Not declared"}</dd>
                  </div>
                  <div>
                    <dt className={consoleFieldLabelClass}>Owner</dt>
                    <dd className={consoleFactValueClass}>{policy.owner ?? "Not declared"}</dd>
                  </div>
                </dl>
                <div>
                  <h4 className={`mb-2 ${consoleRecordTitleClass}`}>
                    Capability references in the artifact
                  </h4>
                  <Tags
                    values={policy.capabilityRefs}
                    empty="No capability references included in this artifact."
                  />
                </div>
                <p className="text-sm leading-6 text-muted-foreground">
                  Rule details and effective workspace decisions are not included in this definition
                  summary.
                </p>
              </article>
            );
          })}
        </div>
        {!policies.length ? (
          <p className="text-sm leading-6 text-muted-foreground">
            No policy definitions are included in this artifact.
          </p>
        ) : null}
      </Panel>
      <Panel title="Configuration identity">
        <dl className="space-y-3 text-sm leading-6">
          <div>
            <dt className={consoleFieldLabelClass}>Effective configuration hash</dt>
            <dd className={consoleFactMonoClass}>{model.effectiveConfigSha}</dd>
          </div>
          <div>
            <dt className={consoleFieldLabelClass}>Environment configuration hash</dt>
            <dd className={consoleFactMonoClass}>{model.envConfigSha}</dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-4 text-sm leading-6">
          <Button asChild variant="link" className="h-auto px-0">
            <Link href={`/platform/configuration-fabric/manifests?lane=${encodeURIComponent(model.lane)}`}>
              Inspect compiled definitions
            </Link>
          </Button>
          <Button asChild variant="link" className="h-auto px-0">
            <Link href="/govern/approvals">Review governed decisions</Link>
          </Button>
        </div>
      </Panel>
    </div>
  );
}
