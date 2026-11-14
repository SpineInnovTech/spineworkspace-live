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
