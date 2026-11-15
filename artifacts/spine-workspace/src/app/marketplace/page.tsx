import { redirect } from "next/navigation";

/** The existing workspace membership checks protect the destination. */
export default function MarketplaceEntry() {
  redirect("/platform/connector-marketplace");
}
