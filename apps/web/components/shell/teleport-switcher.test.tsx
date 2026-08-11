// @vitest-environment jsdom

import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { TeleportSwitcher, TELEPORT_DOMAINS } from "./teleport-switcher";

afterEach(cleanup);

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe("TeleportSwitcher Component", () => {
  it("contains all 18 canonical domain workbenches in TELEPORT_DOMAINS", () => {
    expect(TELEPORT_DOMAINS.length).toBe(18);
    const subdomains = TELEPORT_DOMAINS.map((d) => d.subdomain);
    expect(subdomains).toContain("founder");
    expect(subdomains).toContain("sales");
    expect(subdomains).toContain("customer-success");
    expect(subdomains).toContain("marketing");
    expect(subdomains).toContain("finance");
    expect(subdomains).toContain("operations");
    expect(subdomains).toContain("product");
    expect(subdomains).toContain("engineering");
    expect(subdomains).toContain("account-success");
    expect(subdomains).toContain("technical-account-success");
    expect(subdomains).toContain("business-intelligence");
    expect(subdomains).toContain("campaigns");
    expect(subdomains).toContain("knowledge-management");
    expect(subdomains).toContain("revops");
    expect(subdomains).toContain("support");
    expect(subdomains).toContain("brandstore");
    expect(subdomains).toContain("book-of-records");
    expect(subdomains).toContain("ops");
  });

  it("renders modal when isOpen is true", () => {
    const handleClose = vi.fn();
    render(<TeleportSwitcher isOpen={true} onClose={handleClose} currentDomain="sales" />);

    expect(screen.getByPlaceholderText(/Teleport to any domain workbench/i)).toBeDefined();
    expect(screen.getByText("Sales Pipeline")).toBeDefined();
    expect(screen.getByText("Founder (Customer Zero)")).toBeDefined();
  });

  it("filters domains when typing in search query", () => {
    const handleClose = vi.fn();
    render(<TeleportSwitcher isOpen={true} onClose={handleClose} currentDomain="sales" />);

    const input = screen.getByPlaceholderText(/Teleport to any domain workbench/i);
    fireEvent.change(input, { target: { value: "dora" } });

    // Engineering has DORA metrics
    expect(screen.getByText("Engineering & DevOps")).toBeDefined();
    // Sales should not match
    expect(screen.queryByText("Sales Pipeline")).toBeNull();
  });
});
