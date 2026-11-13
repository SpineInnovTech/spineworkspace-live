"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Banner, Button, consoleFieldLabelClass, Label, Panel, StatusPill } from "@spineworkspace/design-system";
import { consoleFactMonoClass, consoleFactValueClass, consoleRecordClass, consoleRecordTitleClass, ConsoleInput } from "./console-fields";
import { RuntimeFacts } from "./runtime-facts";
import { readMcpRegistration, type McpServer } from "@/lib/console-evidence";
import { McpInventoryPanel } from "./mcp-inventory-panel";
import {
  EvidenceStatus,
  RefreshEvidence,
  evidenceRequest,
  label,
  useConsoleEvidence,
} from "./evidence-client";

export function McpServersPanel({ scope, canManage }: { scope: string; canManage: boolean }) {
  const read = useConsoleEvidence<McpServer[]>(scope, "mcp-servers");
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState(false);
  const [needsReadback, setNeedsReadback] = useState(false);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();
  const inFlight = useRef(false);
  const servers = read.error ? undefined : read.data;

  async function refresh() {
    try {
      const current = await evidenceRequest<McpServer[]>(scope, "mcp-servers");
      await read.mutate(current, { revalidate: false });
      setNeedsReadback(false);
      return current;
    } catch (caught) {
      await read.mutate();
      throw caught;
    }
  }

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || needsReadback) return;
    const registration = readMcpRegistration({ name, url });
    if (!registration) {
      setError("Use an HTTPS endpoint without credentials, query parameters, or a fragment.");
      return;
    }
    inFlight.current = true;
    setPending(true);
    setNeedsReadback(true);
    setError(undefined);
    setMessage(undefined);
    let written: { id: string; status: string; reuse: boolean } | undefined;
    try {
      written = await evidenceRequest(scope, "mcp-servers", registration);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The registration outcome is unknown.");
    }
    try {
      const current = await refresh();
      const confirmed = current.find((server) =>
        written ? server.id === written.id : server.url === registration.url
      );
      if (confirmed) {
        setMessage(
          `Readback confirms ${confirmed.name}: ${label(confirmed.status)}. Discovery, authorization, and execution are not confirmed by registration.`
        );
        if (written) {
          setError(undefined);
          setName("");
          setUrl("");
        }
      } else {
        setError(
          "The independent read did not find this registration. Review the list before retrying."
        );
      }
    } catch {
      setNeedsReadback(true);
      setError(
        "The registration outcome could not be read back. Refresh the server list before submitting again."
      );
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-6 text-muted-foreground">
          Tenant endpoint registry · no credentials stored in this form
        </p>
        <RefreshEvidence
          pending={pending || read.isValidating}
          refresh={() =>
            void refresh().catch(() =>
              setError(
                "The registry could not be refreshed. Try again when the service is available."
              )
            )
          }
        />
      </div>
      <EvidenceStatus error={read.error} loading={read.isLoading} />
      <McpInventoryPanel key={scope} scope={scope} canManage={canManage} servers={servers} />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel
          title="Registered MCP servers"
          description="A persisted registration is the first step. Discovery and granted tool access must be established separately."
        >
          <div className="mb-4 space-y-1">
            <Label htmlFor="mcp-filter">Find a server</Label>
            <ConsoleInput
              id="mcp-filter"
              className="mt-0"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or endpoint…"
            />
          </div>
          {servers?.length ? (
            <ul className="space-y-3">
              {servers
                .filter((server) =>
                  `${server.name} ${server.url}`.toLowerCase().includes(search.toLowerCase())
                )
                .map((server) => (
                  <li key={server.id} className={consoleRecordClass}>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className={consoleRecordTitleClass}>{server.name}</h3>
                      <StatusPill
                        tone={server.status === "pending_discovery" ? "warning" : "neutral"}
                      >
                        {server.status === "pending_discovery"
                          ? "Registered"
                          : label(server.status)}
                      </StatusPill>
                    </div>
                    <div className="mt-3">
                      <RuntimeFacts
                        items={[
                          {
                            label: "Runtime",
                            value:
                              server.status === "pending_discovery"
                                ? "Registered"
                                : label(server.status),
                          },
                          { label: "Endpoint", value: server.url },
                          { label: "Connection source", value: "Connection Fabric" },
                          { label: "Binding", value: "Not recorded on this runtime" },
                          { label: "Credentials", value: "Not stored in MCP Pool" },
                        ]}
                      />
                    </div>
                    <Button asChild variant="link" className="mt-3 h-auto px-0">
                      <Link href="/integrate">Manage the provider connection</Link>
                    </Button>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {server.status === "pending_discovery"
                        ? "Endpoint registered. Workspace discovery and review are tracked in the tool inventory above."
                        : "Registry status only. Review activated capability evidence before using this endpoint for work."}
                    </p>
                    <details className="mt-3 text-sm leading-6">
                      <summary className="cursor-pointer text-primary">
                        Registration details
                      </summary>
                      <dl className="mt-2 space-y-4">
                        <div>
                          <dt className={consoleFieldLabelClass}>Record</dt>
                          <dd className={consoleFactMonoClass}>{server.id}</dd>
                        </div>
                        <div>
                          <dt className={consoleFieldLabelClass}>Created</dt>
                          <dd className={consoleFactValueClass}>{server.createdAt}</dd>
                        </div>
                        <div>
                          <dt className={consoleFieldLabelClass}>Updated</dt>
                          <dd className={consoleFactValueClass}>{server.updatedAt}</dd>
                        </div>
                      </dl>
                    </details>
                  </li>
                ))}
            </ul>
          ) : servers ? (
            <div className="rounded-md border border-dashed border-border bg-muted p-4">
              <h3 className={consoleRecordTitleClass}>No registered MCP servers</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Register an existing HTTPS endpoint to record it for this tenant. This does not
                connect an AI host or authorize any tool.
              </p>
            </div>
          ) : null}
          {servers?.length &&
          !servers.some((server) =>
            `${server.name} ${server.url}`.toLowerCase().includes(search.toLowerCase())
          ) ? (
            <p className="text-sm leading-6 text-muted-foreground">No servers match this search.</p>
          ) : null}
        </Panel>
        <div className="space-y-4">
          {canManage ? (
            <Panel
              title="Register an endpoint"
              description="Use an existing MCP server URL. Keep its credentials in the owning connection service."
            >
              <form onSubmit={(event) => void register(event)} className="space-y-3">
                <fieldset disabled={pending || needsReadback} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="mcp-name">Server name</Label>
                    <ConsoleInput
                      id="mcp-name"
                      className="mt-0"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Company tools"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="mcp-url">HTTPS endpoint</Label>
                    <ConsoleInput
                      id="mcp-url"
                      className="mt-0"
                      type="url"
                      required
                      maxLength={2048}
                      value={url}
                      onChange={(event) => setUrl(event.target.value)}
                      placeholder="https://…/mcp"
                      autoComplete="off"
                    />
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    No passwords, API keys, query parameters, or fragments.
                  </p>
                  <Button type="submit">
                    {pending ? "Saving and reading back…" : "Register server"}
                  </Button>
                </fieldset>
              </form>
            </Panel>
          ) : (
            <Panel title="Registration access">
              <p className="text-sm leading-6 text-muted-foreground">
                Workspace administrators can register endpoints. You can inspect existing records.
              </p>
            </Panel>
          )}
          <Panel title="From registration to governed work">
            <ol className="list-inside list-decimal space-y-3 text-sm leading-6 text-muted-foreground">
              <li>Record the existing endpoint.</li>
              <li>Establish discovery and authorized access through the owning integration.</li>
              <li>Review activated routes before selecting context in Twin.</li>
            </ol>
            <Button asChild variant="link" className="mt-4 h-auto px-0">
              <Link href="/capabilities/network">Inspect activated routes</Link>
            </Button>
          </Panel>
        </div>
      </div>
      {message ? (
        <Banner variant="info" title="Registration read back">
          {message}
        </Banner>
      ) : null}
      {error ? (
        <Banner
          variant="warning"
          title={needsReadback ? "Readback required" : "Registration needs attention"}
        >
          {error}
        </Banner>
      ) : null}
    </div>
  );
}
