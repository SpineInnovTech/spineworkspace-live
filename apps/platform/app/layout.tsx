import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@spineworkspace/design-system/primitives";
import "./globals.css";

/* Enterprise appearance (Figma Make Design Language v2): IBM Plex Sans for interface and display. */
const plexSans = localFont({
  src: "../../../packages/design-system/fonts/ibmplexsans/IBMPlexSansVariable.ttf",
  weight: "100 700",
  display: "swap",
  variable: "--font-plex-sans",
});

const plexMono = localFont({
  src: [
    {
      path: "../../../packages/design-system/fonts/ibmplexmono/IBMPlexMono-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../../packages/design-system/fonts/ibmplexmono/IBMPlexMono-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../../packages/design-system/fonts/ibmplexmono/IBMPlexMono-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  title: "SpineWorkspace Platform",
  description:
    "Governed workspace context, capabilities, connections, and execution for humans and AI.",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-iw-appearance="enterprise"
      className={`${plexSans.variable} ${plexMono.variable}`}
    >
      <body className="bg-background font-sans text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
