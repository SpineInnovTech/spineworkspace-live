import localFont from "next/font/local";

const marketingSans = localFont({
  src: "../../../packages/design-system/fonts/inter/InterVariable.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-marketing",
});

export const marketingFontClassName = marketingSans.variable;
