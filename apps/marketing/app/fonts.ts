import localFont from "next/font/local";

const marketingSansFallback = localFont({
  src: "../../../packages/design-system/fonts/inter/InterVariable.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-marketing-fallback",
});

const marketingMono = localFont({
  src: [
    {
      path: "../../../packages/design-system/fonts/ibmplexmono/IBMPlexMono-Regular.ttf",
      weight: "400",
    },
    {
      path: "../../../packages/design-system/fonts/ibmplexmono/IBMPlexMono-Medium.ttf",
      weight: "500",
    },
    {
      path: "../../../packages/design-system/fonts/ibmplexmono/IBMPlexMono-SemiBold.ttf",
      weight: "600",
    },
  ],
  display: "swap",
  variable: "--font-marketing-mono",
});

export const marketingFontClassName = `${marketingSansFallback.variable} ${marketingMono.variable}`;
