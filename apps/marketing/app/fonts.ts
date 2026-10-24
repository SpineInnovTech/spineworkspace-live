import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";

const marketingSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-marketing",
});

const marketingMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-marketing-mono",
});

export const marketingFontClassName = `${marketingSans.variable} ${marketingMono.variable}`;
