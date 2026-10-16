import { Atkinson_Hyperlegible, Fraunces } from "next/font/google";

const briefDisplay = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-ab-display",
});

const briefText = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-ab-text",
});

export const marketingFontClassName = `${briefDisplay.variable} ${briefText.variable}`;
