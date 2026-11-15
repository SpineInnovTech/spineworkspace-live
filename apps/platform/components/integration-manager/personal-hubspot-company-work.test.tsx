// @vitest-environment jsdom

import { act, createElement, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) =>
    createElement("a", { href }, children),
}));
vi.mock("@spineworkspace/design-system/primitives", () => ({
  Button: (props: ButtonHTMLAttributes<HTMLButtonElement>) => createElement("button", props),
  Banner: ({ title, children }: { title: string; children: ReactNode }) =>
    createElement("div", null, title, children),
  Input: (props: InputHTMLAttributes<HTMLInputElement>) => createElement("input", props),
  Textarea: (props: TextareaHTMLAttributes<HTMLTextAreaElement>) => createElement("textarea", props),
}));

import { PersonalHubSpotCompanyWork } from "./personal-hubspot-company-work";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_path: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { workId: string; description: string };
      return Response.json({
        state: "approval_required",
        companyId: "71021",
        work: { id: body.workId, title: "Renewal" },
        description: body.description,
        planId: "xpl_fixture",
        decisionId: "decision-fixture",
      });
    }),
  );
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function setValue(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(prototype.prototype, "value")!.set!.call(element, value);
  element.dispatchEvent(new Event("input", { bubbles: true }));
}

it("uses the console card for the company update and a muted inset for the proposed text", async () => {
  await act(async () =>
    root.render(
      <PersonalHubSpotCompanyWork
        path="/api/company"
        scope="scope"
        grantId="11111111-1111-4111-8111-111111111111"
        companyId="71021"
        portalId="42"
      />,
    ),
  );
  const disclosure = container.querySelector("details");
  expect(disclosure?.className).toContain("rounded-lg");
  expect(disclosure?.className).toContain("bg-card");
  expect(disclosure?.className).toContain("p-4");
  expect(disclosure?.className).not.toContain("p-3");

  const work = container.querySelector("input")!;
  const description = container.querySelector("textarea")!;
  await act(async () => {
    setValue(work, "work-1");
    setValue(description, "Updated company note");
    container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });

  const quote = [...container.querySelectorAll("p")].find((node) => node.textContent === "Updated company note");
  expect(quote?.className).toContain("bg-muted");
  expect(quote?.className).toContain("text-sm");
  expect(quote?.className).toContain("leading-6");
  expect(quote?.className).not.toContain("bg-card");
});
