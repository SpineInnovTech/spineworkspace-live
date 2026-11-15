"use client";

import { useState, type ReactNode } from "react";
import {
  Banner,
  Button,
  HOST_CLIENT_LIST,
  HOST_CLIENTS,
  OneAccessHeader,
  type AccessContext,
  type Environment,
} from "@spineworkspace/design-system";
import { APP_URLS } from "../lib/fixtures";
import type { ActivationContext } from "../lib/activation-types";

/**
 * Activation shell. The tenant comes from the Gateway-verified session, never
 * from a fixture: when there is no session the surface says so instead of
 * rendering a plausible-looking workspace.
 */
export function ActivationShell({
  context,
  workspaceName,
  environment,
  children,
}: {
  context: ActivationContext | null;
  workspaceName?: string | null;
  environment: Environment;
  children: ReactNode;
}) {
  const [host, setHost] = useState(HOST_CLIENTS["spineworkspace-web"]);

  if (!context?.authenticated || !context.tenant) {
    return (
      <div className="flex min-h-dvh flex-col">
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-12">
          <Banner variant="warning" title="Sign in to continue">
            Activation runs are scoped to your verified tenant and workspace. Sign in through One
            Access, then return to this page.
          </Banner>
          <div className="mt-4">
            <a href={APP_URLS.auth}>
              <Button>Go to sign in</Button>
            </a>
          </div>
        </main>
      </div>
    );
  }

  const accessContext: AccessContext = {
    tenant: {
      id: context.tenant.id,
      name: context.tenant.name,
      slug: context.tenant.slug,
    },
    workspace: {
      id: workspaceName ?? "",
      tenantId: context.tenant.id,
      name: workspaceName ?? "No workspace resolved",
      environment,
    },
    host,
    environment,
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <OneAccessHeader
        context={accessContext}
        hosts={HOST_CLIENT_LIST}
        urls={APP_URLS}
        currentApp="activation"
        onHostChange={(hostId) => {
          const next = HOST_CLIENT_LIST.find((candidate) => candidate.id === hostId);
          if (next) setHost(next);
        }}
      />
      <main className="flex-1">{children}</main>
    </div>
  );
}
