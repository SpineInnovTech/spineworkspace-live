// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { StateBadge, ScreenHeader, PreviewNotice } from "./platform-screen";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("platform-screen component sync proof", () => {
  it("renders state badge with verified label", () => {
    act(() => {
      root.render(<StateBadge state="verified" />);
    });
    expect(container.textContent).toContain("Verified");
  });

  it("renders preview notice with truthful state", () => {
    act(() => {
      root.render(<PreviewNotice />);
    });
    expect(container.textContent).toContain("Screen layout only");
  });

  it("renders screen header with title and intro text", () => {
    act(() => {
      root.render(<ScreenHeader title="Sync Proof Module" intro="Verifying controlled sync." />);
    });
    expect(container.textContent).toContain("Sync Proof Module");
    expect(container.textContent).toContain("Verifying controlled sync.");
  });
});
