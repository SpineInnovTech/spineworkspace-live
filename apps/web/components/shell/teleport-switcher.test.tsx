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
    expect(subdomains).toContain("founderops");
    expect(subdomains).toContain("sales");
    expect(subdomains).toContain("account-success");
    expect(subdomains).toContain("technical-account-success");
    expect(subdomains).toContain("businessops");
    expect(subdomains).toContain("finance");
    expect(subdomains).toContain("revops");
    expect(subdomains).toContain("marketing");
    expect(subdomains).toContain("content");
    expect(subdomains).toContain("service");
    expect(subdomains).toContain("productengineering");
    expect(subdomains).toContain("personal");
    expect(subdomains).toContain("humanresources");
    expect(subdomains).toContain("legal");
    expect(subdomains).toContain("support");
    expect(subdomains).toContain("ops");
    expect(subdomains).toContain("brandstore");
    expect(subdomains).toContain("orgmemory");
  });

  it("renders modal when isOpen is true", () => {
    const handleClose = vi.fn();
    render(<TeleportSwitcher isOpen={true} onClose={handleClose} currentDomain="sales" />);

    expect(screen.getByPlaceholderText(/Teleport to any domain workbench/i)).toBeDefined();
    expect(screen.getByText("Sales Pipeline")).toBeDefined();
    expect(screen.getByText("Founder Ops")).toBeDefined();
  });

  it("filters domains when typing in search query", () => {
    const handleClose = vi.fn();
    render(<TeleportSwitcher isOpen={true} onClose={handleClose} currentDomain="sales" />);

    const input = screen.getByPlaceholderText(/Teleport to any domain workbench/i);
    fireEvent.change(input, { target: { value: "dora" } });

    // Product Engineering has DORA metrics
    expect(screen.getByText("Product Engineering")).toBeDefined();
    // Sales should not match
    expect(screen.queryByText("Sales Pipeline")).toBeNull();
  });
});
