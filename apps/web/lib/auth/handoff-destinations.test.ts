import { expect, it } from "vitest";
import {
  HOST_TXN,
  configuredOrigin,
  hostAuthorizeDestination,
  hostHandoffPath,
  onboardingHandoffPath,
  workbenchDestination,
  workbenchHandoffPath,
  workbenchResumePath,
} from "./handoff-destinations";

const issuer = "https://mcp.fixture.test";
const workbench = "https://workbench.fixture.test";

it("accepts an https origin and loopback http outside production", () => {
  expect(configuredOrigin("https://console.fixture.test", true)?.href).toBe("https://console.fixture.test/");
  for (const loopback of ["http://localhost:3013", "http://127.0.0.1:3013", "http://[::1]:3013"])
    expect(configuredOrigin(loopback, false)?.origin).toBe(new URL(loopback).origin);
});

it.each([
  ["http://localhost:3013", true],
  ["https://user:secret@console.test", false],
  ["https://console.test?next=evil", false],
  ["https://console.test#fragment", false],
  ["https://console.test/other", false],
  ["not a url", false],
  ["javascript:alert(1)", false],
] as const)("rejects invalid configured origin %s", (configured, production) => {
  expect(configuredOrigin(configured, production)).toBeNull();
});

it("rejects an absent configured origin", () => {
  expect(configuredOrigin(undefined, false)).toBeNull();
});

it.each(["/workspace", "/workspace/approvals?plan=xpl_abc-1"])(
  "accepts a bounded workbench path %s",
  (path) => {
    expect(workbenchResumePath(path)).toBe(path);
  }
);

it.each([
  "/workspacex",
  "/platform",
  "//evil.test/workspace",
  "/workspace/../x",
  "/workspace#review",
  "/workspace?token=secret",
  "/workspace?plan=<script>",
])("rejects an unsafe workbench path %s", (path) => {
  expect(workbenchResumePath(path)).toBeNull();
});

it("accepts only the canonical workbench hand-off", () => {
  const handoff = `/auth/workbench?${new URLSearchParams({ path: "/workspace/approvals?plan=xpl_abc-1" })}`;
  expect(workbenchHandoffPath(handoff)).toBe(handoff);
  expect(workbenchHandoffPath("/auth/workbench?path=%2fworkspace")).toBeNull();
  expect(workbenchHandoffPath("/auth/workbench?path=%2Fworkspace&extra=1")).toBeNull();
});

it("accepts only a canonical host transaction id", () => {
  const handoff = "/auth/host?txn=txn_0123456789abcdef0123456789abcdef";
  expect(HOST_TXN.test("txn_0123456789abcdef0123456789abcdef")).toBe(true);
  expect(hostHandoffPath(handoff)).toBe(handoff);
});

it.each([
  "/auth/host?txn=txn_0123456789ABCDEF0123456789abcdef",
  "/auth/host?txn=txn_0123456789abcdef0123456789abcde",
  "/auth/host?txn=txn_0123456789abcdef0123456789abcdef&extra=1",
  "/auth/host?txn=txn_0123456789abcdef0123456789abcdef#fragment",
  `https://evil.test/auth/host?txn=txn_0123456789abcdef0123456789abcdef`,
])("rejects an unsafe host hand-off %s", (path) => {
  expect(hostHandoffPath(path)).toBeNull();
});

it("builds the workbench destination on the configured origin", () => {
  const handoff = `/auth/workbench?${new URLSearchParams({ path: "/workspace/approvals?plan=xpl_abc-1" })}`;
  expect(workbenchDestination(handoff, workbench, true)).toBe(
    `${workbench}/workspace/approvals?plan=xpl_abc-1`
  );
  expect(workbenchDestination(handoff, undefined, true)).toBeNull();
});

it("builds the host authorization destination on the configured issuer", () => {
  const id = "0123456789abcdef0123456789abcdef";
  const handoff = `/auth/host?txn=txn_${id}`;
  expect(hostAuthorizeDestination(handoff, issuer, true)).toBe(`${issuer}/oauth/authorize?txn=txn_${id}`);
  expect(hostAuthorizeDestination(handoff, undefined, true)).toBeNull();
});

it("treats onboarding hand-offs as workbench or host only", () => {
  const workbenchHandoff = `/auth/workbench?${new URLSearchParams({ path: "/workspace" })}`;
  const hostHandoff = `/auth/host?txn=txn_0123456789abcdef0123456789abcdef`;
  expect(onboardingHandoffPath(workbenchHandoff)).toBe(workbenchHandoff);
  expect(onboardingHandoffPath(hostHandoff)).toBe(hostHandoff);
  expect(onboardingHandoffPath("/auth/platform?target=integrations")).toBeNull();
});
