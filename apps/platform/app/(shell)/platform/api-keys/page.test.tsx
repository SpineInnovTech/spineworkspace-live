import { expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));

import ApiKeysPage from "./page";

it("sends the retired API keys address to Developers", () => {
  expect(() => ApiKeysPage()).toThrow("REDIRECT:/developers/keys");
});
