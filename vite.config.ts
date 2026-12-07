// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     VITE_* env injection, @ path alias, React/TanStack dedupe, error logger plugins, and
//     sandbox detection (port/host/strictPort).
// Never add compression (compressPublicAssets, vite-plugin-compression).
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Frontend-only: there is no server. TanStack Start runs in SPA mode and the build
// prerenders a single static HTML shell (dist/client/index.html) that boots the app in
// the browser. Nitro (the server build) is turned off. Static hosting serves dist/client
// and rewrites every route to index.html (see vercel.json).
export default defineConfig({
  nitro: false,
  tanstackStart: {
    spa: {
      enabled: true,
      prerender: { outputPath: "/index.html" },
    },
  },
});
