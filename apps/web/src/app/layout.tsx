import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "IntegrateWise Workbench",
  description: "The governed operational Workbench.",
  openGraph: {
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const content = <body>{children}</body>;
  return (
    <html lang="en">
      {clerkPublishableKey ? (
        <ClerkProvider publishableKey={clerkPublishableKey}>{content}</ClerkProvider>
      ) : (
        content
      )}
    </html>
  );
}
