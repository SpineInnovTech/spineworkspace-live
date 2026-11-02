import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TwinPanel } from "./twin-panel";

describe("unconnected Platform Twin", () => {
  it("reports unavailability without customer activity, confidence, or executable actions", () => {
    const html = renderToStaticMarkup(createElement(TwinPanel));
    expect(html).toContain("Twin conversation is not available in this view yet.");
    expect(html).not.toMatch(/Acme|Globex|Salesforce|confidence|Live|<form|<button|<textarea/);
  });
});
