// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ActivityFeedWorkbench } from "./activity-feed-workbench";
import { CalendarWorkbench } from "./calendar-workbench";
import { CallsWorkbench } from "./calls-workbench";
import { ChatWorkbench } from "./chat-workbench";
import { DocumentsWorkbench } from "./documents-workbench";
import { EmailWorkbench } from "./email-workbench";
import { FavoritesWorkbench } from "./favorites-workbench";
import { KnowledgeWorkbench } from "./knowledge-workbench";
import { MeetingsWorkbench } from "./meetings-workbench";
import { NotesWorkbench } from "./notes-workbench";
import { PersonalActivityWorkbench } from "./personal-activity-workbench";
import { RecentWorkWorkbench } from "./recent-work-workbench";

const destination = { id: "surface", label: "Surface", href: "/workspace", group: "personal" } as never;

const surfaces = [
  ["Email", EmailWorkbench],
  ["Chat", ChatWorkbench],
  ["Calendar", CalendarWorkbench],
  ["Calls", CallsWorkbench],
  ["Meetings", MeetingsWorkbench],
  ["Notes", NotesWorkbench],
  ["Favorites", FavoritesWorkbench],
  ["Documents", DocumentsWorkbench],
  ["Knowledge", KnowledgeWorkbench],
  ["Activity", ActivityFeedWorkbench],
  ["Recent work", RecentWorkWorkbench],
  ["Personal activity", PersonalActivityWorkbench],
] as const;

afterEach(() => cleanup());

describe("communications and personal surfaces", () => {
  it("render without fixture customer names", () => {
    for (const [label, Surface] of surfaces) {
      const view = render(<Surface destination={destination} />);
      const text = view.container.textContent ?? "";
      expect(text, label).not.toMatch(/Acme|Bravo|CloudMatrix|Sarah Kimura/);
      view.unmount();
    }
  });
});
