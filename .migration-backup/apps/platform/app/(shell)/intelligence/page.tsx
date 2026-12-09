import { redirect } from "next/navigation";

export const metadata = {
  title: "Intelligence — SpineWorkspace Platform",
};

/** Route moved in the console IA migration. Stub kept for one release. */
export default function Page() {
  redirect("/intelligence/domains");
}
