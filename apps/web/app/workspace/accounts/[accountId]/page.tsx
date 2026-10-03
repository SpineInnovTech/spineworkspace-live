/**
 * Account deep link — /workspace/accounts/:accountId
 *
 * Compiled on the server with the same gateway loader as
 * /workspace/work/account-360. The first HTML response is the authorized
 * projection or the gateway denial. It does not wait for browser hydration.
 */

import { headers } from "next/headers";

import { compileAccountWorkbench } from "@/lib/account-workbench";

import { AccountDeepLink } from "./account-deep-link";

export default async function Account360Page({
  params,
}: {
  params: Promise<{ accountId: string }>;
}) {
  const { accountId } = await params;
  const initial = await compileAccountWorkbench(accountId, new Headers(await headers()));
  return <AccountDeepLink accountId={accountId} initial={initial} />;
}
