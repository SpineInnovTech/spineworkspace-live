import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./spine-theme.css";
import { Navigation } from "@/components/navigation";

export const metadata: Metadata = {
  title: "Spine Workspace — The Self-Organizing Workspace | IntegrateWise",
  description:
    "Spine Workspace assembles the exact context, data, and governed actions you need based on your role, your domain, and what is happening right now.",
  generator: "IntegrateWise",
  keywords: [
    "workspace",
    "productivity",
    "AI",
    "business operations",
    "customer success",
    "revenue operations",
  ],
  openGraph: {
    title: "Spine Workspace — The Self-Organizing Workspace",
    description:
      "The workspace that organizes itself around your work. Not a dashboard. A compiled projection of work.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Spine Workspace",
    description: "The self-organizing workspace for modern teams",
  },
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
  colorScheme: "dark",
  themeColor: "#0b0a09",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen bg-background text-foreground">
        <Navigation />
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
