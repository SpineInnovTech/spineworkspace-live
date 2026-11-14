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
