"use client";

/**
 * react-router stub for Next.js App Router compatibility.
 * Provides useNavigate() backed by next/navigation so L1 components
 * that import from 'react-router' work without crashing.
 */

import { useRouter } from "next/navigation";

export function useNavigate() {
  const router = useRouter();
  return (path: string) => {
    router.push(path);
  };
}

export function useLocation() {
  return { pathname: "/", search: "", hash: "" };
}

export function useParams<T extends Record<string, string>>(): T {
  return {} as T;
}

export function useSearchParams() {
  return [new URLSearchParams(), () => {}] as const;
}

// Re-export as default too for compatibility
export default { useNavigate, useLocation, useParams, useSearchParams };
