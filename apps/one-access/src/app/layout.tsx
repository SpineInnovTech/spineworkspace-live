import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpineWorkspace — Sign In",
  description: "Sign in to SpineWorkspace",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
