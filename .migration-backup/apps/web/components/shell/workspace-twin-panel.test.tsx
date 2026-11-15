// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { useEffect, useRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { TwinProvider, useTwin } from "@/lib/twin-context";
import { WorkspaceTwinPanel } from "./workspace-twin-panel";

function OpenPanel({ surface }: { surface: string }) {
  const twin = useTwin();
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    twin.onToggle();
    twin.setSurface(surface);
  }, [surface, twin]);
  return <WorkspaceTwinPanel />;
}

afterEach(() => cleanup());

describe("WorkspaceTwinPanel", () => {
  it("does not render sample accounts when the Twin is active", () => {
    render(
      <TwinProvider twinState="material_signal">
        <OpenPanel surface="home" />
      </TwinProvider>
    );
    expect(screen.getByText("No active observations")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Sarah Kimura|Bravo|CloudMatrix|Acme/);
  });
});
