"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";

export type PageTransitionKind = "dashboard" | "detail" | "back" | "modal";

export const SMOOTH_DECEL_EASE = [0.32, 0.72, 0, 1] as const;

export const PAGE_TRANSITION_VARIANTS: Record<PageTransitionKind, Variants> = {
  dashboard: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease: SMOOTH_DECEL_EASE } },
    exit: { opacity: 0, transition: { duration: 0.15, ease: SMOOTH_DECEL_EASE } },
  },
  detail: {
    initial: { opacity: 0.85, x: "100%" },
    animate: { opacity: 1, x: "0%", transition: { duration: 0.28, ease: SMOOTH_DECEL_EASE } },
    exit: { opacity: 0, x: "-20%", transition: { duration: 0.16, ease: SMOOTH_DECEL_EASE } },
  },
  back: {
    initial: { opacity: 0.85, x: "-100%" },
    animate: { opacity: 1, x: "0%", transition: { duration: 0.28, ease: SMOOTH_DECEL_EASE } },
    exit: { opacity: 0, x: "20%", transition: { duration: 0.16, ease: SMOOTH_DECEL_EASE } },
  },
  modal: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.22, ease: SMOOTH_DECEL_EASE } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15, ease: SMOOTH_DECEL_EASE } },
  },
};

const MODAL_ROUTES = new Set(["/get-started", "/contact", "/demo"]);

function pathDepth(pathname: string): number {
  return pathname.split("/").filter(Boolean).length;
}

export function inferTransitionKind(
  previousPath: string | null,
  nextPath: string,
  isPopState: boolean
): PageTransitionKind {
  if (MODAL_ROUTES.has(nextPath)) return "modal";
  if (!previousPath || previousPath === nextPath) return "dashboard";
  if (isPopState) return "back";
  const prevDepth = pathDepth(previousPath);
  const nextDepth = pathDepth(nextPath);
  if (nextDepth > prevDepth && nextDepth >= 2) return "detail";
  if (nextDepth < prevDepth && prevDepth >= 2) return "back";
  return "dashboard";
}

export function RoutePageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const prefersReducedMotion = useReducedMotion();
  const prevPathRef = useRef<string | null>(null);
  const scrollMapRef = useRef<Map<string, number>>(new Map());
  const popFlagRef = useRef(false);
  const [navigation, setNavigation] = useState<{ pathname: string; kind: PageTransitionKind }>({
    pathname,
    kind: "dashboard",
  });

  if (navigation.pathname !== pathname) {
    setNavigation({
      pathname,
      kind: inferTransitionKind(navigation.pathname, pathname, popFlagRef.current),
    });
  }

  useEffect(() => {
    const onPopState = () => {
      popFlagRef.current = true;
    };
    const onScroll = () => {
      scrollMapRef.current.set(window.location.pathname, window.scrollY);
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const prev = prevPathRef.current;
    const isPop = popFlagRef.current;
    popFlagRef.current = false;
    if (prev !== null && prev !== pathname) {
      if (isPop) {
        const saved = scrollMapRef.current.get(pathname) ?? 0;
        requestAnimationFrame(() => window.scrollTo({ top: saved, behavior: "auto" }));
      } else if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    }
    prevPathRef.current = pathname;
  }, [pathname]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        data-route-key={pathname}
        data-transition-kind={navigation.kind}
        initial={prefersReducedMotion ? false : "initial"}
        animate={prefersReducedMotion ? undefined : "animate"}
        exit={prefersReducedMotion ? undefined : "exit"}
        variants={prefersReducedMotion ? undefined : PAGE_TRANSITION_VARIANTS[navigation.kind]}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function ViewTransition({
  viewKey,
  kind = "dashboard",
  className,
  children,
}: {
  viewKey: string;
  kind?: PageTransitionKind;
  className?: string;
  children: ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={viewKey}
        variants={PAGE_TRANSITION_VARIANTS[kind]}
        initial="initial"
        animate="animate"
        exit="exit"
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
