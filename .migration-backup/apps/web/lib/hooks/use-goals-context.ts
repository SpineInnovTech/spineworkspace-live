"use client";

import { useEffect, useState } from "react";
import type { GoalsCanvasSlice } from "@spineworkspace/context-contracts";

export type GoalsContextFetchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; data: GoalsCanvasSlice }
  | { status: "error" };

/** Fetches goals canvas slice when not already supplied by context:fetch. */
export function useGoalsContext(accountId?: string, initial?: GoalsCanvasSlice | null) {
  const [state, setState] = useState<GoalsContextFetchState>(() =>
    initial ? { status: "ok", data: initial } : { status: "idle" }
  );

  useEffect(() => {
    if (initial) {
      setState({ status: "ok", data: initial });
      return;
    }
    setState({ status: "loading" });
    const qs = accountId ? `?account_id=${encodeURIComponent(accountId)}` : "";
    fetch(`/api/spine/goals-context${qs}`, { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) {
          setState({ status: "error" });
          return;
        }
        const body = (await res.json()) as {
          operating_profile_ref?: GoalsCanvasSlice["operating_profile_ref"];
          evaluations?: GoalsCanvasSlice["evaluations"];
          coverage_note?: string;
        };
        setState({
          status: "ok",
          data: {
            contract_version: "goals-canvas.v1",
            operating_profile_ref: body.operating_profile_ref ?? null,
            evaluations: body.evaluations ?? [],
            coverage_explanation: body.coverage_note,
          },
        });
      })
      .catch(() => setState({ status: "error" }));
  }, [accountId, initial]);

  return state;
}
