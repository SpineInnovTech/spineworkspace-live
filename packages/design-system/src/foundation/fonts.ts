import { Atkinson_Hyperlegible, Fraunces, IBM_Plex_Mono, Inter } from "next/font/google";

// The one font set for every SpineWorkspace surface. Each app puts
// `designSystemFontClassName` on <html>; the foundation stacks in tokens.css
// read the variables it defines (--font-body, --font-inter, --font-heading,
// --font-code), so `font-sans`, `font-display` and `font-mono` resolve to the
// same loaded families in marketing, entry, workbench and console apps.
const body = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-body",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const heading = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-heading",
});

const code = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-code",
});

export const designSystemFontClassName = [
  body.variable,
  inter.variable,
  heading.variable,
  code.variable,
].join(" ");
