import { expect } from "vitest";

/** Locate a facet semantically and require it to retain the authorized projection. */
export function getTwinFacetLink(navigation: ParentNode, tab: string, projection: string): HTMLAnchorElement {
  const origin = "https://workspace.test";
  const matches = Array.from(navigation.querySelectorAll<HTMLAnchorElement>("a[href]")).filter((link) => {
    const url = new URL(link.getAttribute("href")!, origin);
    return url.origin === origin && url.pathname === "/workspace/twin" && url.searchParams.get("tab") === tab;
  });
  expect(matches, `one link for Twin facet ${tab}`).toHaveLength(1);
  const link = matches[0]!;
  const url = new URL(link.getAttribute("href")!, origin);
  expect(url.searchParams.getAll("tab")).toEqual([tab]);
  expect(url.searchParams.getAll("projection")).toEqual([projection]);
  return link;
}
