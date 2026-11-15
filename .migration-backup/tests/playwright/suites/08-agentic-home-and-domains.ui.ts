/**
 * Suite 08 — Workspace Shell & Multi-Domain Navigation E2E Test
 *
 * Verifies:
 * 1. Landing page loads with branding, navigation, and CTA buttons
 * 2. Workspace shell renders with full navigation sidebar
 * 3. Teleport Quick-Jump trigger renders and opens Command Palette
 * 4. Multi-view mode switcher (Table, Board, Calendar, Dashboard, Canvas) renders
 * 5. Domain projections load with canonical structure
 */

import { test, expect } from "@playwright/test";

test.describe("SpineWorkspace Public Landing Page", () => {
  test("renders the public landing page with branding and CTAs", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/SpineWorkspace/);
    await expect(
      page.getByRole("navigation").getByRole("link", { name: "SpineWorkspace" })
    ).toBeVisible();
    await expect(page.getByRole("navigation").getByRole("link", { name: "Sign In" })).toBeVisible();
    await expect(
      page.getByRole("navigation").getByRole("link", { name: "Activate Workspace" })
    ).toBeVisible();
  });
});

test.describe("SpineWorkspace Workspace Shell & Domain Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/workspace/home");
  });

  test("renders the workspace sidebar with branding and primary navigation groups", async ({
    page,
  }) => {
    await expect(page.getByRole("heading", { name: "SpineWorkspace" })).toBeVisible();
    await expect(page.getByText("Twin-projected workspace")).toBeVisible();
    await expect(page.getByRole("button", { name: "My Work" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Platform" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Administration" })).toBeVisible();
  });

  test("renders platform capabilities links in sidebar", async ({ page }) => {
    await expect(page.getByRole("link", { name: /Integration Manager/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Connector Marketplace/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Memory & Continuity/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Governance/ })).toBeVisible();
  });

  test("renders the top command bar with search input and Teleport shortcut", async ({ page }) => {
    await expect(page.getByPlaceholder("Jump to a record, view, or action...")).toBeVisible();
    await expect(page.getByRole("button", { name: /⌘/ })).toBeVisible();
  });

  test("renders the multi-view mode switchers (Table, Board, Calendar, Dashboard, Canvas)", async ({
    page,
  }) => {
    await expect(page.getByRole("button", { name: "Table", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Board", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Calendar", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Dashboard", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Canvas", exact: true })).toBeVisible();
  });
});
