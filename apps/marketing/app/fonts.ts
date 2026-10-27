import { Inter } from "next/font/google";

const marketingSans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-marketing",
});

export const marketingFontClassName = marketingSans.variable;
