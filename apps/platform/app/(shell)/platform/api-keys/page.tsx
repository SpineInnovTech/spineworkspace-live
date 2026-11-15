import { redirect } from "next/navigation";

/** API keys belong to Developers. This address stays as a redirect. */
export default function ApiKeysPage() {
  redirect("/developers/keys");
}
