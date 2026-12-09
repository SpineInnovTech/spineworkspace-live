import { beforeEach, vi } from "vitest";

// Unit tests must not depend on a real workspace signing secret. Tests that
// exercise the alternate binding explicitly supply their own fixture value.
beforeEach(() => vi.stubEnv("SESSION_SECRET", ""));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
  }),
  usePathname: () => "/workspace/work",
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

const store = new Map<string, string>();
const storageMock: Storage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { store.set(k, String(v)); },
  removeItem: (k: string) => { store.delete(k); },
  clear: () => { store.clear(); },
  get length() { return store.size; },
  key: (i: number) => Array.from(store.keys())[i] ?? null,
};

// Fail setup visibly if the test environment cannot install its isolated storage.
if (typeof window !== "undefined") {
  Object.defineProperty(window, "localStorage", { value: storageMock, writable: true, configurable: true });
}
Object.defineProperty(globalThis, "localStorage", { value: storageMock, writable: true, configurable: true });
