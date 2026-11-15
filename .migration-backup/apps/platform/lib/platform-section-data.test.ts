import { afterEach, describe, expect, it, vi } from "vitest";
import { loadPlatformSection } from "./platform-section-data";
import { resolvePlatformSection } from "./platform-sections";

afterEach(() => vi.unstubAllGlobals());

describe("platform section evidence", () => {
  it.each(["integration-manager", "connector-marketplace"])(
    "does not present the in-memory registry as verified connections on %s",
    async (slug) => {
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);
      const publish = vi.fn();

      await loadPlatformSection(
        resolvePlatformSection(slug),
        new AbortController().signal,
        publish
      );

      expect(fetchMock).not.toHaveBeenCalled();
      expect(publish).toHaveBeenLastCalledWith(
        expect.objectContaining({ state: "unbound", rows: [] })
      );
    }
  );

  it("describes the static MCP manifest as a catalog without asserting tenant connection status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          tenantId: "iw-customer-zero",
          servers: [
            { id: "github", name: "GitHub", enabled: true, status: "connected" },
            { id: "slack", name: "Slack", enabled: false },
          ],
        })
      )
    );
    const publish = vi.fn();

    await loadPlatformSection(
      resolvePlatformSection("mcp-pool"),
      new AbortController().signal,
      publish
    );

    const result = publish.mock.lastCall?.[0];
    expect(result.state).toBe("catalog");
    expect(result.notice).toContain("reference entries");
    expect(result.notice).toContain("requires a verified connection");
    expect(result.rows.map((row: { detail: string }) => row.detail)).toEqual([
      "Listed in reference catalog",
      "Disabled in reference catalog",
    ]);
    expect(JSON.stringify(result)).not.toContain("connected");
    expect(JSON.stringify(result)).not.toContain("iw-customer-zero");
  });

  it("clears previous rows when loading and ignores a response parsed after navigation", async () => {
    let finishJson!: (body: unknown) => void;
    const pendingJson = new Promise((resolve) => {
      finishJson = resolve;
    });
    const parseJson = vi.fn(() => pendingJson);
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: parseJson });
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();
    const publish = vi.fn();

    const pending = loadPlatformSection(
      resolvePlatformSection("activation-hub"),
      controller.signal,
      publish
    );
    await vi.waitFor(() => expect(parseJson).toHaveBeenCalled());
    expect(publish).toHaveBeenCalledWith(expect.objectContaining({ state: "loading", rows: [] }));
    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ signal: controller.signal })
    );

    controller.abort();
    await loadPlatformSection(
      resolvePlatformSection("integration-manager"),
      new AbortController().signal,
      publish
    );
    finishJson({ navigation: [{ id: "old", label: "Previous section", href: "/old" }] });
    await pending;

    expect(publish).toHaveBeenCalledTimes(2);
    expect(publish).toHaveBeenLastCalledWith(
      expect.objectContaining({ state: "unbound", rows: [] })
    );
  });

  it("does not report a malformed discovery response as an empty tenant", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ error: "no discovery" }))
    );
    const publish = vi.fn();
    await loadPlatformSection(
      resolvePlatformSection("activation-hub"),
      new AbortController().signal,
      publish
    );
    expect(publish).toHaveBeenLastCalledWith(
      expect.objectContaining({ state: "unavailable", rows: [] })
    );
  });

  it("keeps a forbidden response distinct from an unavailable source", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 403 }))
    );
    const publish = vi.fn();
    await loadPlatformSection(
      resolvePlatformSection("activation-hub"),
      new AbortController().signal,
      publish
    );
    expect(publish).toHaveBeenLastCalledWith(
      expect.objectContaining({ state: "denied", rows: [] })
    );
  });

  it.each(["constructor", "__proto__", "toString"])(
    "rejects inherited property %s as a section",
    (slug) => {
      expect(resolvePlatformSection(slug)).toBeNull();
    }
  );
});
