import { ClerkProvider } from "@clerk/nextjs";
import type { ReactNode } from "react";
export const metadata = { title: "One Auth | Spine Workspace" };
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body style={{fontFamily:"system-ui",margin:0,background:"#f5f8fc",color:"#10233e"}}><ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up"><main style={{maxWidth:720,margin:"64px auto",padding:24}}>{children}</main></ClerkProvider></body></html>; }
