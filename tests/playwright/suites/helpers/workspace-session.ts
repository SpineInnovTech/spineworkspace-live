/** Fixture-backed browser entry. These helpers do not verify Descope or live memberships. */
import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import { setIwSessionCookie } from "./session-cookies";

export async function installFixtureSession(
  page: Page,
  kind: "ready" | "new" | "restricted" | "expired" | "missing" | "multi" = "ready"
) {
  const token = `fixture-${kind}-${randomUUID()}`;
  await setIwSessionCookie(page.context(), token);
  return token;
}

export async function assertVerifiedProgress(
  page: Page,
  domain?: string,
  expected = { tenant: "tenant-demo", principal: "principal-demo" }
) {
  const response = await page.request.get("/api/onboarding/state");
  expect(response.status()).toBe(200);
  const { state, durableSync } = await response.json();
  expect(state.principalId).toBe(expected.principal);
  expect(state.tenantId).toBe(expected.tenant);
  expect(state.profileReady).toBe(true);
  expect(state.completed).toBe(false);
  expect(durableSync).toBe(false);
  if (domain) expect(state.profile.department).toBe(domain);
  return state;
}

export async function unlockWorkspaceSession(page: Page) {
  await installFixtureSession(page);
  await assertVerifiedProgress(page, "account-success");
}

export async function expectAutomaticEntry(
  page: Page,
  domain: string,
  path = `/workspace/work/${domain}/${domain === "founderops" ? "company-overview" : "dashboard"}`
) {
  await expect(page).toHaveURL((url) => url.pathname === path, { timeout: 30_000 });
  await assertVerifiedProgress(page, domain);
  await expect(page.getByTestId("ia-app-shell")).toHaveCount(1);
  await expect(page.getByTestId("work-region-slots")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Workbench unavailable", exact: true })
  ).toHaveCount(0);
  await expect(page.getByText("Choose your work role")).toHaveCount(0);
  await expect(page.locator("input[name='work-role']")).toHaveCount(0);
  await expect(page.getByRole("combobox", { name: "Industry" })).toHaveCount(0);
  await expect(
    page.getByText("We couldn't save your workspace. Try again to continue.")
  ).toHaveCount(0);
}
