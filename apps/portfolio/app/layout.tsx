import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spine Portfolio — Projects & Showcase | IntegrateWise",
  description:
    "Showcase of Spine Workspace projects, case studies, and implementation examples demonstrating real-world applications.",
  keywords: [
    "portfolio",
    "projects",
    "Spine Workspace",
    "showcase",
    "case studies",
    "implementations",
  ],
  openGraph: {
    title: "Spine Portfolio — Projects & Showcase",
    description: "Real-world Spine Workspace implementations and projects",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Spine Portfolio",
    description: "Showcase of Spine Workspace projects and capabilities",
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
      <body className="antialiased min-h-screen bg-background text-foreground">{children}</body>
    </html>
  );
}
