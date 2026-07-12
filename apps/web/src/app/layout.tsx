import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TopBar } from "@/components/TopBar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "IntegrateWise — One click to make tools and AI work for humans",
  description: "Connect your tools, unify your data, and let AI help without taking over.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <TopBar />
        <main className="min-h-screen bg-[var(--iw-bg-page)]">
          {children}
        </main>
      </body>
    </html>
  );
}
