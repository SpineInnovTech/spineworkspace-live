import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// Root vite.config.ts — points to apps/web as the Vite root so the v0
// preview engine detects this monorepo as a Vite React application.
// All config mirrors apps/web/vite.config.ts; keep them in sync.

export default defineConfig({
  root: path.resolve(__dirname, "apps/web"),
  envPrefix: ["VITE_", "NEXT_PUBLIC_"],
  plugins: [tailwindcss(), react()],
  resolve: {
    extensions: [".js", ".jsx", ".ts", ".tsx", ".json"],
    alias: {
      "@": path.resolve(__dirname, "apps/web/src"),
      "next/navigation": path.resolve(__dirname, "apps/web/src/shims/next-navigation.ts"),
      "next/link": path.resolve(__dirname, "apps/web/src/shims/next-link.tsx"),
      "next/image": path.resolve(__dirname, "apps/web/src/shims/next-image.tsx"),
      "next/router": path.resolve(__dirname, "apps/web/src/shims/next-navigation.ts"),
    },
  },
  build: {
    target: "esnext",
    outDir: path.resolve(__dirname, "apps/web/dist"),
  },
  server: {
    port: 5173,
    open: false,
  },
  define: {
    "import.meta.env.VITE_SPINE_PROVIDER": JSON.stringify(
      process.env.VITE_SPINE_PROVIDER ?? "local-mock"
    ),
    "import.meta.env.VITE_API_BASE_URL": JSON.stringify(
      process.env.VITE_API_BASE_URL ?? ""
    ),
  },
});
