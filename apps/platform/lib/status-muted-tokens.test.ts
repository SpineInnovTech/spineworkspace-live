import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync(
  new URL("../../../packages/design-system/src/foundation/tokens.css", import.meta.url),
  "utf8",
);

const aliases = [
  ["--success-muted", "--iw-success-fill"],
  ["--success-muted-foreground", "--iw-success-text"],
  ["--warning-muted", "--iw-warning-fill"],
  ["--warning-muted-foreground", "--iw-warning-text"],
  ["--danger-muted", "--iw-danger-fill"],
  ["--danger-muted-foreground", "--iw-danger-text"],
  ["--info-muted", "--iw-info-fill"],
  ["--info-muted-foreground", "--iw-info-text"],
] as const;

it("points console status fills at the theme badge pairs", () => {
  const root = css.slice(css.indexOf(":root {"), css.indexOf("\n.dark {"));
  for (const [name, target] of aliases) {
    expect(root).toContain(`${name}: var(${target});`);
  }
  const dark = css.slice(css.indexOf("\n.dark {"));
  for (const token of [
    "--iw-success-fill",
    "--iw-success-text",
    "--iw-warning-fill",
    "--iw-warning-text",
    "--iw-danger-fill",
    "--iw-danger-text",
    "--iw-info-fill",
    "--iw-info-text",
  ]) {
    expect(dark).toContain(`${token}:`);
  }
});

it("registers the danger ring on the same accent as the badge", () => {
  const root = css.slice(css.indexOf(":root {"), css.indexOf("\n.dark {"));
  const theme = css.slice(css.indexOf("@theme inline"));
  expect(root).toContain("--danger: var(--iw-danger);");
  expect(theme).toContain("--color-danger: var(--danger);");
  expect(css.slice(css.indexOf("\n.dark {"))).toContain("--iw-danger:");
});

it("registers muted status colors for readable banner and chip text", () => {
  const theme = css.slice(css.indexOf("@theme inline"));
  for (const name of [
    "--color-success-muted: var(--success-muted);",
    "--color-success-muted-foreground: var(--success-muted-foreground);",
    "--color-warning-muted: var(--warning-muted);",
    "--color-warning-muted-foreground: var(--warning-muted-foreground);",
    "--color-danger-muted: var(--danger-muted);",
    "--color-danger-muted-foreground: var(--danger-muted-foreground);",
    "--color-info-muted: var(--info-muted);",
    "--color-info-muted-foreground: var(--info-muted-foreground);",
  ]) {
    expect(theme).toContain(name);
  }
  const banner = readFileSync(
    new URL("../../../packages/design-system/src/platform/banner.tsx", import.meta.url),
    "utf8",
  );
  expect(banner).toContain("bg-warning-muted text-warning-muted-foreground");
  expect(banner).toContain("bg-success-muted text-success-muted-foreground");
  expect(banner).toContain("bg-info-muted text-info-muted-foreground");
  expect(banner).toContain("bg-danger-muted text-danger-muted-foreground");
  expect(banner).toContain("bg-primary/10 text-foreground");
});

it("paints status dots with the badge text", () => {
  const status = readFileSync(
    new URL("../../../packages/design-system/src/core/status.tsx", import.meta.url),
    "utf8",
  );
  expect(status).toContain('success: "bg-success-muted-foreground"');
  expect(status).toContain('warning: "bg-warning-muted-foreground"');
  expect(status).toContain('danger: "bg-danger-muted-foreground"');
  expect(status).toContain('info: "bg-info-muted-foreground"');
  expect(status).not.toMatch(/warning: "bg-warning"/);
  expect(status).not.toMatch(/success: "bg-success"/);
});

it("uses a link color that stays readable off a white card", () => {
  const root = css.slice(css.indexOf(":root {"), css.indexOf("\n.dark {"));
  const dark = css.slice(css.indexOf("\n.dark {"), css.indexOf("@theme inline"));
  const theme = css.slice(css.indexOf("@theme inline"));
  expect(root).toContain("--iw-link: #0B5CAB;");
  expect(root).toContain("--link: var(--iw-link);");
  expect(root).toContain("--accent-foreground: var(--iw-link);");
  expect(dark).toContain("--iw-link: #93C5FD;");
  expect(theme).toContain("--color-link: var(--link);");

  const button = readFileSync(
    new URL("../../../packages/design-system/src/components/ui/button.tsx", import.meta.url),
    "utf8",
  );
  const header = readFileSync(
    new URL("../../../packages/design-system/src/platform/shell.tsx", import.meta.url),
    "utf8",
  );
  const twin = readFileSync(
    new URL("../components/shell/console-header.tsx", import.meta.url),
    "utf8",
  );
  const navigation = readFileSync(
    new URL("../components/shell/console-sidebar.tsx", import.meta.url),
    "utf8",
  );
  const integrations = readFileSync(
    new URL("../components/integration-manager/integration-manager.tsx", import.meta.url),
    "utf8",
  );
  expect(button).toContain('link: "text-link underline-offset-4 hover:underline"');
  expect(header).toContain("tracking-[0.16em] text-link");
  // Preserve the approved light selection fill on both the navigation and the active Twin toggle.
  expect(navigation).toContain('const selected = "bg-[#EFF6FF] font-medium text-link";');
  expect(twin).toContain('twinOpen ? "bg-[#EFF6FF] text-[#1D4ED8]"');
  expect(twin).not.toContain("text-primary");
  expect(integrations).toContain("bg-primary/10 text-xs font-semibold text-link");
  expect(integrations).toContain("bg-primary/10 text-lg font-semibold text-link");
});
