import { readFileSync } from "node:fs";
import postcss from "postcss";
import { describe, expect, it } from "vitest";

import {
  inferTransitionKind,
  PAGE_TRANSITION_VARIANTS,
  SMOOTH_DECEL_EASE,
} from "../components/glass/page-transition";

const css = postcss.parse(readFileSync(new URL("../app/globals.css", import.meta.url), "utf8"));

function rootTokens(): Record<string, string> {
  const result: Record<string, string> = {};
  css.walkRules(":root", (rule) => {
    rule.walkDecls((decl) => {
      result[decl.prop] = decl.value;
    });
  });
  return result;
}

function luminance(hex: string): number {
  const channels = hex
    .replace("#", "")
    .match(/.{2}/g)!
    .map((value) => {
      const channel = Number.parseInt(value, 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
  return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
}

function contrastRatio(foreground: string, background: string): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (lighter! + 0.05) / (darker! + 0.05);
}

describe("Spine reference color system & Two-Layer Liquid Glass contract", () => {
  const tokens = rootTokens();

  it("maps the Spine InnovTech reference palette (#F6FAFF, #08092E, #0665FF, #009FDF)", () => {
    expect(tokens["--iw-bg-primary"]).toBe("#f6faff");
    expect(tokens["--iw-text-primary"]).toBe("#08092e");
    expect(tokens["--iw-primary"]).toBe("#0665ff");
    expect(tokens["--iw-spine"]).toBe("#009fdf");
    expect(tokens["--background"]).toBe("246 250 255");
    expect(tokens["--foreground"]).toBe("8 9 46");
    expect(tokens["--primary"]).toBe("6 101 255");
    expect(tokens["--spine"]).toBe("0 159 223");
  });

  it("maintains WCAG AA (>= 4.5:1) contrast across text, links, primary buttons, and status badges", () => {
    for (const token of [
      "--iw-text-primary",
      "--iw-text-secondary",
      "--iw-text-muted",
      "--iw-link",
    ]) {
      expect(contrastRatio(tokens[token]!, tokens["--iw-bg-primary"]!)).toBeGreaterThanOrEqual(4.5);
    }
    expect(
      contrastRatio(tokens["--iw-primary-foreground"]!, tokens["--iw-primary"]!)
    ).toBeGreaterThanOrEqual(4.5);
    for (const status of ["success", "warning", "danger", "info"]) {
      expect(
        contrastRatio(tokens[`--iw-${status}-text`]!, tokens[`--iw-${status}-fill`]!)
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("defines exact 5% / 10% / 15% glass surface tiers with 24px / 32px / 40px blur", () => {
    const componentsLayer = css.nodes.find(
      (node) => node.type === "atrule" && node.name === "layer" && node.params === "components"
    );
    expect(componentsLayer?.type).toBe("atrule");
    for (const [selector, opacity, blur] of [
      [".glass-surface-1", "0.05", "24px"],
      [".glass-surface-2", "0.1", "32px"],
      [".glass-surface-3", "0.15", "40px"],
    ] as const) {
      const decls: Record<string, string> = {};
      if (componentsLayer && componentsLayer.type === "atrule") {
        componentsLayer.walkRules((rule) => {
          if (rule.selectors.includes(selector)) {
            rule.walkDecls((d) => {
              decls[d.prop] = d.value;
            });
          }
        });
      }
      expect(decls.background).toBe(`rgba(255, 255, 255, ${opacity})`);
      expect(decls["backdrop-filter"]).toContain(`blur(${blur})`);
      expect(decls.border).toBe("1px solid var(--iw-border)");
    }
  });

  it("infers directional page transition variants with [0.32, 0.72, 0, 1] smooth deceleration", () => {
    expect(SMOOTH_DECEL_EASE).toEqual([0.32, 0.72, 0, 1]);
    expect(Object.keys(PAGE_TRANSITION_VARIANTS)).toEqual(["dashboard", "detail", "back", "modal"]);
    expect(inferTransitionKind("/", "/pricing", false)).toBe("dashboard");
    expect(inferTransitionKind("/solutions", "/solutions/sales", false)).toBe("detail");
    expect(inferTransitionKind("/solutions/sales", "/solutions", false)).toBe("back");
    expect(inferTransitionKind("/pricing", "/", true)).toBe("back");
    expect(inferTransitionKind("/", "/get-started", false)).toBe("modal");
  });
});
