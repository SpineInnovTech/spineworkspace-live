// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NeonSignIn } from "./neon-sign-in";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

afterEach(() => {
  cleanup();
  replace.mockReset();
});

describe("Neon sign-in", () => {
  it("posts credentials to the same-origin Neon Auth route and follows returnTo", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ returnTo: "/workspace" }),
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<NeonSignIn next="/workspace" />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "person@example.test" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/workspace"));
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/neon/sign-in", expect.objectContaining({ method: "POST" }));
    const body = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(body).toMatchObject({ email: "person@example.test", mode: "sign-in", returnTo: "/workspace" });
    expect(JSON.stringify(body)).not.toContain("neon.tech");
  });
});
