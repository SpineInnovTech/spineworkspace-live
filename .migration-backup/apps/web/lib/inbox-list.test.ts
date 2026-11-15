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
      governancePrepare: null,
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

  it("preserves a top-level canonical action without turning the message ID into a Work ID", () => {
    const action = {
      capability_id: "crm.account.update",
      input: { accountId: "account-8", fields: { amount: 0, notify: false } },
      expected_effects: [{ description: "Apply the reviewed account update", targetId: "account-8" }],
      work_id: "work-8",
      idempotency_key: "proposal-8",
    };
    const mapped = mapInboxListItem({
      id: "message-8", source: "signal", subject: "Account needs review",
      governance_prepare: action,
    }, "all");
    expect(mapped?.governancePrepare).toEqual(action);
  });

  it("keeps an inbox message readable when its action is malformed", () => {
    const mapped = mapInboxListItem({
      id: "message-9", source: "email", subject: "Account note",
      governance_prepare: { capability_id: "email.send", input: {}, expected_effects: [] },
    }, "all");
    expect(mapped?.subject).toBe("Account note");
    expect(mapped?.governancePrepare).toBeNull();
  });

  it("does not derive an executable action from Twin prose or a nested descriptor", () => {
    const row = {
      id: "message-10", source: "signal", subject: "Follow-up",
      twinContext: {
        proposedAction: "Tag with Follow-up",
        governance_prepare: {
          capability_id: "crm.account.update", input: {},
          idempotency_key: "nested-proposal:v1",
          expected_effects: [{ description: "Update account" }],
        },
      },
    };
    const mapped = mapInboxListItem(row, "all");
    expect(mapped?.twinContext.proposedAction).toBe("Tag with Follow-up");
    expect(mapped?.governancePrepare).toBeNull();
  });
});
