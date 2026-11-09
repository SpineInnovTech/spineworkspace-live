import { redirect } from "next/navigation";

export const metadata = {
  title: "Twin Workbench — SpineWorkspace Platform",
};

export default function TwinPage() {
  redirect("/intelligence/twin");
}
