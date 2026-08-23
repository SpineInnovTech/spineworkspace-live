import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./spine-theme.css";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export const metadata: Metadata = {
  title: {
    default: `${MARKETING_POSITIONING.productName} — ${MARKETING_POSITIONING.category} | ${MARKETING_POSITIONING.companyName}`,
    template: `%s — ${MARKETING_POSITIONING.productName} | ${MARKETING_POSITIONING.companyName}`,
  },
  description: MARKETING_POSITIONING.summary,
  generator: "IntegrateWise",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
