import { describe, expect, it } from "vitest";

import { mapInboxListItem } from "./inbox-list";

describe("mapInboxListItem", () => {
  it("keeps a real inbox row and does not invent a Twin draft", () => {
    const mapped = mapInboxListItem(
      {
        id: "msg-1",
        source: "email",
        sender: "Ada Lovelace",
        subject: "Renewal note",
        preview: "Please review the clause.",
        timestamp: "2026-10-03T12:00:00Z",
        urgency: "high",
        read: false,
        linkedEntities: [{ id: "acc-1", name: "Analytical Engines", type: "account" }],
      },
      "all"
    );

    expect(mapped).toMatchObject({
      id: "msg-1",
      sender: "Ada Lovelace",
      senderInitials: "AL",
      entity: "Analytical Engines",
      entityType: "account",
      read: false,
      urgency: "high",
      twinContext: { summary: "", draftReply: "", proposedAction: "", confidence: 0 },
    });
  });

  it("drops rows that are not a known inbox source", () => {
    expect(
      mapInboxListItem({ id: "x", source: "crm", subject: "Deal" }, "all")
    ).toBeNull();
  });

  it("does not mark an all-list row unread when the payload omits read", () => {
    const mapped = mapInboxListItem(
      { id: "msg-2", source: "signal", subject: "Health moved" },
      "all"
    );
    expect(mapped?.read).toBe(true);
    expect(mapped?.sender).toBe("");
    expect(mapped?.entity).toBe("");
  });

  it("treats an unread-list row as unread when read is omitted", () => {
    const mapped = mapInboxListItem(
      { id: "msg-3", source: "approval", subject: "Approve plan" },
      "unread"
    );
    expect(mapped?.read).toBe(false);
  });
});
