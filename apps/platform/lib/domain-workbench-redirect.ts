import { redirect } from "next/navigation";

/**
 * Customer Success and Technical Operations are domain workbench surfaces.
 * The Platform console does not host them. A missing workbench origin
 * returns the operator to the console home rather than a fixture screen.
 */
export function redirectToDomainWorkbench(): never {
  redirect(process.env.NEXT_PUBLIC_WORKBENCH_URL ?? "/");
}
