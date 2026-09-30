"use client";

import { useState, type ReactNode } from "react";
import {
  HOST_CLIENT_LIST,
  OneAccessHeader,
  type AccessContext,
} from "@spineworkspace/design-system";
import { APP_URLS, DEFAULT_CONTEXT } from "../lib/fixtures";

export function ActivationShell({ children }: { children: ReactNode }) {
  const [context, setContext] = useState<AccessContext>(DEFAULT_CONTEXT);

  return (
    <div className="flex min-h-dvh flex-col">
      <OneAccessHeader
        context={context}
        hosts={HOST_CLIENT_LIST}
        urls={APP_URLS}
        currentApp="activation"
        onHostChange={(hostId) => {
          const host = HOST_CLIENT_LIST.find((h) => h.id === hostId);
          if (host) setContext((c) => ({ ...c, host }));
        }}
      />
      <main className="flex-1">{children}</main>
    </div>
  );
}
