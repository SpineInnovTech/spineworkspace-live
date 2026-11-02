import type { Metadata, Viewport } from "next";
import { designSystemFontClassName } from "@spineworkspace/one-access-ui/fonts";
import { Providers } from "../components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "One Access — Central Auth Portal",
  description:
    "Universal identity, consent, approved-client registry, sessions, and security for the SpineWorkspace One Access Network.",
};

export const viewport: Viewport = {
  themeColor: "#0F1115",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark bg-background ${designSystemFontClassName}`}>
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
