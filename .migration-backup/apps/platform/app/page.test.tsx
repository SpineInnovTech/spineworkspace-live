/**
 * @vitest-environment jsdom
 */
import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import PublicPlatformPage, { metadata } from "./page";

describe("public platform landing page", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it("introduces the shared workspace and routes platform entry through the protected overview", async () => {
    await act(async () => root.render(<PublicPlatformPage />));
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelector("h1")?.textContent).toContain("humans and AI.");
    expect(container.textContent).toContain("One Auth");
    expect(container.textContent).toContain("Central Gateway");
    expect(container.querySelectorAll('a[href="/overview"]').length).toBeGreaterThanOrEqual(3);
  });

  it("keeps navigation limited to existing page sections", async () => {
    await act(async () => root.render(<PublicPlatformPage />));
    const ids = new Set(Array.from(container.querySelectorAll("[id]"), (element) => element.id));
    const anchors = Array.from(container.querySelectorAll('a[href^="#"]'));
    expect(anchors.length).toBeGreaterThan(0);
    for (const anchor of anchors) {
      expect(ids.has(anchor.getAttribute("href")!.slice(1))).toBe(true);
    }
  });

  it("uses the SpineWorkspace lockup and complete social metadata", async () => {
    await act(async () => root.render(<PublicPlatformPage />));
    expect(container.querySelectorAll('a[aria-label="SpineWorkspace home"]')).toHaveLength(2);
    expect(container.textContent).toContain("SpineWorkspace");
    expect(metadata.openGraph).toMatchObject({
      title: metadata.title,
      description: metadata.description,
      type: "website",
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary",
      title: metadata.title,
      description: metadata.description,
    });
    expect(metadata.openGraph).not.toHaveProperty("url");
    expect(metadata.openGraph).not.toHaveProperty("images");
  });
});
