import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://spineworkspace.com"),
  title: "SpineWorkspace — Reference",
  description: "Preserved SpineWorkspace reference implementation.",
  generator: "SpineWorkspace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
