import { describe, expect, it } from "vitest";
import { launchSolutionByApexPath } from "./launch-solutions";
import { isApexProductPath, productSitemapPaths, retiredRouteRedirect } from "./product-paths";
import { readSolutionTopic, SOLUTION_TOPIC_SLUGS } from "./public-solution-topics";

describe("public solution topics", () => {
  it.each(SOLUTION_TOPIC_SLUGS)("%s is a canonical public page, not a domain or retired route", (slug) => {
    const path = `/solutions/${slug}`;
    const topic = readSolutionTopic(slug)!;
    expect(isApexProductPath(path)).toBe(true);
    expect(productSitemapPaths()).toContain(path);
    expect(retiredRouteRedirect(path)).toBeNull();
    expect(launchSolutionByApexPath(path)).toBeFalsy();
    expect(isApexProductPath(topic.related.href)).toBe(true);
    expect(topic.sections.length).toBeGreaterThanOrEqual(2);
  });

  it("does not treat unknown, domain, or inherited keys as public topics", () => {
    for (const slug of ["missing", "account-success", "constructor", "__proto__"]) {
      expect(readSolutionTopic(slug)).toBeUndefined();
    }
  });
});
